import { Role } from '../types';

export interface AuthUser {
  uid: string;
  email: string;
  displayName: string;
  role: Role;
  emailVerified: boolean;
  mfaVerified: boolean;
  provider: 'email' | 'google' | 'firebase';
}

interface StoredLocalAccount {
  uid: string;
  email: string;
  displayName: string;
  role: Role;
  salt: string;
  passwordHash: string;
}

const LOCAL_ACCOUNTS_KEY = 'swiftmoto_auth_accounts_v1';

async function hashPasswordWithSalt(password: string, salt: string): Promise<string> {
  const raw = new TextEncoder().encode(`${salt}:${password}`);
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const digest = await window.crypto.subtle.digest('SHA-256', raw);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return btoa(`${salt}:${password}`);
}

function generateSalt(): string {
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    const buf = new Uint8Array(16);
    window.crypto.getRandomValues(buf);
    return Array.from(buf).map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  return Math.random().toString(36).substring(2, 14);
}

function loadLocalAccounts(): StoredLocalAccount[] {
  try {
    const raw = localStorage.getItem(LOCAL_ACCOUNTS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveLocalAccounts(accounts: StoredLocalAccount[]): void {
  localStorage.setItem(LOCAL_ACCOUNTS_KEY, JSON.stringify(accounts));
}

function getFirebaseApiKey(): string | undefined {
  const key = import.meta.env.VITE_FIREBASE_API_KEY;
  return key && String(key).trim().length > 10 ? String(key).trim() : undefined;
}

export async function signUpWithEmail(params: {
  email: string;
  password: string;
  displayName: string;
  role: Role;
}): Promise<{ ok: boolean; user?: AuthUser; error?: string }> {
  const email = params.email.trim().toLowerCase();
  const password = params.password;
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }
  if (password.length < 8) {
    return { ok: false, error: 'Password must be at least 8 characters.' };
  }

  const firebaseKey = getFirebaseApiKey();
  if (firebaseKey) {
    try {
      const res = await fetch(
        `https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${encodeURIComponent(firebaseKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password, returnSecureToken: true }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        return { ok: false, error: data?.error?.message || 'Firebase registration failed.' };
      }
      return {
        ok: true,
        user: {
          uid: data.localId,
          email,
          displayName: params.displayName.trim() || email.split('@')[0],
          role: params.role,
          emailVerified: false,
          mfaVerified: params.role === 'customer',
          provider: 'firebase',
        },
      };
    } catch {
      return { ok: false, error: 'Unable to reach Firebase Auth.' };
    }
  }

  const accounts = loadLocalAccounts();
  if (accounts.some((a) => a.email === email)) {
    // Allow re-onboarding if updating local profile, or verify password
    const existing = accounts.find((a) => a.email === email)!;
    const checkHash = await hashPasswordWithSalt(password, existing.salt);
    if (checkHash !== existing.passwordHash) {
      return { ok: false, error: 'An account with this email already exists. Please sign in.' };
    }
    return {
      ok: true,
      user: {
        uid: existing.uid,
        email: existing.email,
        displayName: params.displayName.trim() || existing.displayName,
        role: params.role,
        emailVerified: true,
        mfaVerified: params.role === 'customer',
        provider: 'email',
      },
    };
  }

  const salt = generateSalt();
  const passwordHash = await hashPasswordWithSalt(password, salt);
  const uid = `usr-${Math.random().toString(36).substring(2, 10)}`;
  const newAccount: StoredLocalAccount = {
    uid,
    email,
    displayName: params.displayName.trim() || email.split('@')[0],
    role: params.role,
    salt,
    passwordHash,
  };
  saveLocalAccounts([...accounts, newAccount]);

  return {
    ok: true,
    user: {
      uid,
      email,
      displayName: newAccount.displayName,
      role: params.role,
      emailVerified: true,
      mfaVerified: params.role === 'customer',
      provider: 'email',
    },
  };
}

export async function signInWithEmail(params: {
  email: string;
  password: string;
  role: Role;
}): Promise<{ ok: boolean; user?: AuthUser; error?: string }> {
  const email = params.email.trim().toLowerCase();
  const password = params.password;
  if (!email || !password) {
    return { ok: false, error: 'Email and password are required.' };
  }

  const firebaseKey = getFirebaseApiKey();
  if (firebaseKey) {
    try {
      const res = await fetch(
        `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${encodeURIComponent(firebaseKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password, returnSecureToken: true }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        return { ok: false, error: data?.error?.message || 'Invalid email or password.' };
      }
      return {
        ok: true,
        user: {
          uid: data.localId,
          email,
          displayName: data.displayName || email.split('@')[0],
          role: params.role,
          emailVerified: true,
          mfaVerified: params.role === 'customer',
          provider: 'firebase',
        },
      };
    } catch {
      return { ok: false, error: 'Unable to reach Firebase Auth.' };
    }
  }

  const accounts = loadLocalAccounts();
  const existing = accounts.find((a) => a.email === email);
  if (!existing) {
    // Allow pre-seeded demo accounts (e.g. lerato.k@gmail.com, vivian.k@swiftmoto.co.za, dispatch@swiftmoto.co.za)
    if (
      (email === 'lerato.k@gmail.com' ||
        email === 'vivian.k@swiftmoto.co.za' ||
        email === 'dispatch@swiftmoto.co.za') &&
      password.length >= 8
    ) {
      return {
        ok: true,
        user: {
          uid: `demo-${params.role}`,
          email,
          displayName:
            params.role === 'driver'
              ? 'Vivian Khumalo'
              : params.role === 'management'
                ? 'Central Dispatch'
                : 'Lerato Khumalo',
          role: params.role,
          emailVerified: true,
          mfaVerified: params.role === 'customer',
          provider: 'email',
        },
      };
    }
    return { ok: false, error: 'Account not found. Please create a Passenger or Driver profile first.' };
  }

  const checkHash = await hashPasswordWithSalt(password, existing.salt);
  if (checkHash !== existing.passwordHash) {
    return { ok: false, error: 'Incorrect password.' };
  }

  return {
    ok: true,
    user: {
      uid: existing.uid,
      email: existing.email,
      displayName: existing.displayName,
      role: params.role,
      emailVerified: true,
      mfaVerified: params.role === 'customer',
      provider: 'email',
    },
  };
}
