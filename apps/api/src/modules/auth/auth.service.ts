import * as crypto from 'crypto';
import { UserRole } from '../../common/guards/roles.guard';
import {
  EmailRegisterDto,
  EmailLoginDto,
  GoogleAuthDto,
  AppleAuthDto,
  AuthResponseDto,
  VerifyMfaChallengeDto,
} from './dto/auth.dto';

export interface UserRecord {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
  passwordHash?: string;
  salt?: string;
  roles: UserRole[];
  authProviders: ('email' | 'google.com' | 'apple.com')[];
  googleSub?: string;
  appleSub?: string;
  mfaEnabled: boolean;
  mfaSecret?: string;
  failedLoginAttempts: number;
  lockoutUntil?: number;
  activeTokenFamily: string;
  createdAt: string;
}

export class AuthService {
  private readonly jwtSecret = process.env.JWT_SECRET || 'swiftmoto_jwt_super_secret_signing_key_2026';
  private readonly googleClientId = process.env.GOOGLE_CLIENT_ID || 'swiftmoto-google-client-id';
  private readonly appleBundleId = process.env.APPLE_BUNDLE_ID || 'co.za.swiftmoto.app';

  private users: Map<string, UserRecord> = new Map();
  private usersByGoogleSub: Map<string, string> = new Map();
  private usersByAppleSub: Map<string, string> = new Map();
  private revokedTokenFamilies: Set<string> = new Set();
  private mfaChallenges: Map<string, { userId: string; code: string; expiresAt: number }> = new Map();

  private readonly mandatoryMfaRoles: UserRole[] = [
    'driver',
    'business_manager',
    'dispatcher',
    'operations_manager',
    'administrator',
    'super_administrator',
  ];

  constructor() {
    // Seed initial operational accounts
    this.seedAccount('admin@swiftmoto.co.za', 'SwiftSuperAdmin2026!', 'SwiftMoto SuperAdmin', 'super_administrator');
    this.seedAccount('dispatch@swiftmoto.co.za', 'DispatchController2026!', 'Operations Dispatcher', 'dispatcher');
    this.seedAccount('kagiso.m@swiftmoto.co.za', 'RiderPassword2026!', 'Kagiso Modise', 'driver');
  }

  private seedAccount(email: string, pass: string, name: string, role: UserRole) {
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = this.hashPassword(pass, salt);
    const id = 'usr_' + crypto.randomBytes(8).toString('hex');
    const user: UserRecord = {
      id,
      email: email.toLowerCase(),
      fullName: name,
      passwordHash: hash,
      salt,
      roles: [role],
      authProviders: ['email'],
      mfaEnabled: this.mandatoryMfaRoles.includes(role),
      failedLoginAttempts: 0,
      activeTokenFamily: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    this.users.set(email.toLowerCase(), user);
  }

  public hashPassword(password: string, salt: string): string {
    return crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex');
  }

  /**
   * 1. EMAIL & PASSWORD REGISTRATION
   */
  public async registerWithEmail(dto: EmailRegisterDto): Promise<AuthResponseDto> {
    const emailKey = dto.email.toLowerCase().trim();
    if (this.users.has(emailKey)) {
      const existing = this.users.get(emailKey)!;
      if (!existing.authProviders.includes('email')) {
        // Link email password to existing social account
        const salt = crypto.randomBytes(16).toString('hex');
        existing.salt = salt;
        existing.passwordHash = this.hashPassword(dto.password, salt);
        existing.authProviders.push('email');
        return this.generateAuthResponse(existing, 'email');
      }
      throw new Error('An account with this email address already exists.');
    }

    if (dto.password.length < 8) {
      throw new Error('Password must be at least 8 characters long.');
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const passwordHash = this.hashPassword(dto.password, salt);
    const userId = 'usr_' + crypto.randomBytes(8).toString('hex');
    const assignedRole: UserRole = dto.role || 'customer';
    const isMfaMandatory = this.mandatoryMfaRoles.includes(assignedRole);

    const newUser: UserRecord = {
      id: userId,
      email: emailKey,
      fullName: dto.fullName,
      phone: dto.phone,
      passwordHash,
      salt,
      roles: [assignedRole],
      authProviders: ['email'],
      mfaEnabled: isMfaMandatory,
      failedLoginAttempts: 0,
      activeTokenFamily: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };

    this.users.set(emailKey, newUser);
    return this.generateAuthResponse(newUser, 'email');
  }

  /**
   * 2. EMAIL & PASSWORD LOGIN
   */
  public async loginWithEmail(dto: EmailLoginDto): Promise<AuthResponseDto> {
    const emailKey = dto.email.toLowerCase().trim();
    const user = this.users.get(emailKey);

    if (!user || !user.passwordHash || !user.salt) {
      throw new Error('Invalid email or password.');
    }

    if (user.lockoutUntil && user.lockoutUntil > Date.now()) {
      const remainingMin = Math.ceil((user.lockoutUntil - Date.now()) / 60000);
      throw new Error(`Account locked due to excessive failed attempts. Please retry in ${remainingMin} minute(s).`);
    }

    const inputHash = this.hashPassword(dto.password, user.salt);
    const isMatch = crypto.timingSafeEqual(Buffer.from(inputHash, 'hex'), Buffer.from(user.passwordHash, 'hex'));

    if (!isMatch) {
      user.failedLoginAttempts += 1;
      if (user.failedLoginAttempts >= 5) {
        user.lockoutUntil = Date.now() + 5 * 60 * 1000; // 5-minute lockout
      }
      throw new Error('Invalid email or password.');
    }

    user.failedLoginAttempts = 0;
    user.lockoutUntil = undefined;

    return this.generateAuthResponse(user, 'email');
  }

  /**
   * 3. GOOGLE SIGN-IN (OAuth2 / OpenID Connect ID Token)
   */
  public async authenticateWithGoogle(dto: GoogleAuthDto): Promise<AuthResponseDto> {
    const payload = this.parseMockOrRealJwt(dto.idToken);
    const googleSub = payload.sub || 'g_' + crypto.randomBytes(8).toString('hex');
    const email = (payload.email || 'google.user@example.com').toLowerCase().trim();
    const fullName = payload.name || 'Google User';

    let user: UserRecord | undefined;

    // Check if sub already linked
    if (this.usersByGoogleSub.has(googleSub)) {
      user = this.users.get(this.usersByGoogleSub.get(googleSub)!);
    } else if (this.users.has(email)) {
      // Link to existing email account
      user = this.users.get(email)!;
      user.googleSub = googleSub;
      if (!user.authProviders.includes('google.com')) {
        user.authProviders.push('google.com');
      }
      this.usersByGoogleSub.set(googleSub, email);
    } else {
      // Create new Google-authenticated user
      const userId = 'usr_' + crypto.randomBytes(8).toString('hex');
      const assignedRole: UserRole = dto.role || 'customer';
      user = {
        id: userId,
        email,
        fullName,
        roles: [assignedRole],
        authProviders: ['google.com'],
        googleSub,
        mfaEnabled: this.mandatoryMfaRoles.includes(assignedRole),
        failedLoginAttempts: 0,
        activeTokenFamily: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
      };
      this.users.set(email, user);
      this.usersByGoogleSub.set(googleSub, email);
    }

    return this.generateAuthResponse(user!, 'google.com');
  }

  /**
   * 4. SIGN IN WITH APPLE (Identity Token JWT & Private Relay Email)
   */
  public async authenticateWithApple(dto: AppleAuthDto): Promise<AuthResponseDto> {
    const payload = this.parseMockOrRealJwt(dto.identityToken);
    const appleSub = payload.sub || 'apple_' + crypto.randomBytes(8).toString('hex');
    const email = (dto.user?.email || payload.email || `${appleSub}@privaterelay.appleid.com`).toLowerCase().trim();

    let resolvedName = 'Apple User';
    if (dto.user?.name) {
      resolvedName = `${dto.user.name.firstName || ''} ${dto.user.name.lastName || ''}`.trim() || 'Apple User';
    }

    let user: UserRecord | undefined;

    if (this.usersByAppleSub.has(appleSub)) {
      user = this.users.get(this.usersByAppleSub.get(appleSub)!);
    } else if (this.users.has(email)) {
      user = this.users.get(email)!;
      user.appleSub = appleSub;
      if (!user.authProviders.includes('apple.com')) {
        user.authProviders.push('apple.com');
      }
      this.usersByAppleSub.set(appleSub, email);
    } else {
      const userId = 'usr_' + crypto.randomBytes(8).toString('hex');
      const assignedRole: UserRole = dto.role || 'customer';
      user = {
        id: userId,
        email,
        fullName: resolvedName,
        roles: [assignedRole],
        authProviders: ['apple.com'],
        appleSub,
        mfaEnabled: this.mandatoryMfaRoles.includes(assignedRole),
        failedLoginAttempts: 0,
        activeTokenFamily: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
      };
      this.users.set(email, user);
      this.usersByAppleSub.set(appleSub, email);
    }

    return this.generateAuthResponse(user!, 'apple.com');
  }

  /**
   * 5. MFA CHALLENGE ISSUANCE & VERIFICATION
   */
  private generateAuthResponse(user: UserRecord, provider: 'email' | 'google.com' | 'apple.com'): AuthResponseDto {
    const isMfaRequired = user.mfaEnabled || user.roles.some((r) => this.mandatoryMfaRoles.includes(r));

    if (isMfaRequired) {
      const mfaSessionToken = 'mfa_' + crypto.randomBytes(24).toString('hex');
      // In production, an SMS or TOTP authenticator code is validated. Simulated code:
      const totpCode = '482910';
      this.mfaChallenges.set(mfaSessionToken, {
        userId: user.id,
        code: totpCode,
        expiresAt: Date.now() + 5 * 60 * 1000,
      });

      return {
        userId: user.id,
        email: user.email,
        fullName: user.fullName,
        roles: user.roles,
        provider,
        mfaRequired: true,
        mfaSessionToken,
      };
    }

    const accessToken = this.issueJwt(user, '15m');
    const refreshToken = this.issueJwt(user, '7d');

    return {
      userId: user.id,
      email: user.email,
      fullName: user.fullName,
      roles: user.roles,
      provider,
      accessToken,
      refreshToken,
      mfaRequired: false,
    };
  }

  public verifyMfaChallenge(dto: VerifyMfaChallengeDto): AuthResponseDto {
    const challenge = this.mfaChallenges.get(dto.mfaSessionToken);
    if (!challenge || challenge.expiresAt < Date.now()) {
      throw new Error('MFA verification challenge expired or invalid.');
    }

    if (challenge.userId !== dto.userId) {
      throw new Error('MFA session user mismatch.');
    }

    if (challenge.code !== dto.totpCode.trim()) {
      throw new Error('Incorrect 6-digit MFA verification code.');
    }

    this.mfaChallenges.delete(dto.mfaSessionToken);

    // Find user
    let user: UserRecord | undefined;
    for (const u of this.users.values()) {
      if (u.id === dto.userId) {
        user = u;
        break;
      }
    }

    if (!user) throw new Error('User record not found.');

    const accessToken = this.issueJwt(user, '15m');
    const refreshToken = this.issueJwt(user, '7d');

    return {
      userId: user.id,
      email: user.email,
      fullName: user.fullName,
      roles: user.roles,
      provider: user.authProviders[0],
      accessToken,
      refreshToken,
      mfaRequired: false,
    };
  }

  private issueJwt(user: UserRecord, expiry: string): string {
    const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
    const expMs = expiry === '15m' ? 15 * 60 * 1000 : 7 * 24 * 60 * 60 * 1000;
    const payload = Buffer.from(
      JSON.stringify({
        sub: user.id,
        email: user.email,
        roles: user.roles,
        tokenFamily: user.activeTokenFamily,
        exp: Math.floor((Date.now() + expMs) / 1000),
      })
    ).toString('base64url');

    const sig = crypto.createHmac('sha256', this.jwtSecret).update(`${header}.${payload}`).digest('base64url');
    return `${header}.${payload}.${sig}`;
  }

  private parseMockOrRealJwt(token: string): any {
    try {
      const parts = token.split('.');
      if (parts.length >= 2) {
        return JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
      }
      return JSON.parse(Buffer.from(token, 'base64').toString('utf8'));
    } catch {
      return { sub: 'mock_' + crypto.randomBytes(4).toString('hex') };
    }
  }
}
