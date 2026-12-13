import { UserRole } from '../../../common/guards/roles.guard';

export interface EmailRegisterDto {
  email: string;
  password: string;
  fullName: string;
  phone?: string;
  role?: UserRole;
  marketingConsent?: boolean;
}

export interface EmailLoginDto {
  email: string;
  password: string;
  ipAddress?: string;
}

export interface GoogleAuthDto {
  idToken: string;
  role?: UserRole;
  clientType?: 'web' | 'ios' | 'android';
}

export interface AppleAuthDto {
  identityToken: string;
  authorizationCode?: string;
  user?: {
    name?: {
      firstName?: string;
      lastName?: string;
    };
    email?: string;
  };
  role?: UserRole;
}

export interface AuthResponseDto {
  userId: string;
  email: string;
  fullName: string;
  roles: UserRole[];
  provider: 'email' | 'google.com' | 'apple.com';
  accessToken?: string;
  refreshToken?: string;
  mfaRequired: boolean;
  mfaSessionToken?: string;
}

export interface VerifyMfaChallengeDto {
  userId: string;
  mfaSessionToken: string;
  totpCode: string;
}
