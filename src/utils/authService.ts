import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  sendEmailVerification,
  signOut as firebaseSignOut,
  updateProfile,
} from 'firebase/auth';
import { firebaseAuth, googleProvider, isFirebaseConfigured } from './firebaseClient';
import { validateSouthAfricanId, hashSaId, maskSaId } from './saId';
import {
  checkIfSaIdBanned,
  getIdentityBySaIdHash,
  getIdentityByUid,
  saveVerifiedIdentity,
} from './database';
import { Role } from '../types';

export interface AuthUser {
  uid: string;
  email: string;
  displayName: string;
  role: Role;
  emailVerified: boolean;
  mfaVerified: boolean;
  saIdHash: string;
  maskedSaId: string;
  saIdVerified: boolean;
  provider: 'firebase_email' | 'firebase_google';
}

export async function signUpWithVerifiedSaId(params: {
  email: string;
  password: string;
  displayName: string;
  phone: string;
  saIdNumber: string;
  role: Role;
}): Promise<{ ok: boolean; user?: AuthUser; error?: string }> {
  if (!isFirebaseConfigured || !firebaseAuth) {
    return {
      ok: false,
      error: 'Firebase Auth is not configured. Set VITE_FIREBASE_API_KEY in .env.',
    };
  }

  const email = params.email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }
  if (params.password.length < 8) {
    return { ok: false, error: 'Password must be at least 8 characters.' };
  }

  // 1. Validate 13-digit South African ID
  const saCheck = validateSouthAfricanId(params.saIdNumber);
  if (!saCheck.valid || !saCheck.normalized || !saCheck.gender || !saCheck.dateOfBirth) {
    return { ok: false, error: saCheck.error || 'Invalid South African ID.' };
  }

  const saIdHash = await hashSaId(saCheck.normalized);
  const masked = maskSaId(saCheck.normalized);

  // 2. Check Scammer / Fraud Blacklist (blocks across ANY email, phone, or Google account)
  const ban = await checkIfSaIdBanned(saIdHash);
  if (ban) {
    return {
      ok: false,
      error: `Account blocked: This South African ID (${ban.maskedSaId}) is permanently banned (${ban.reason}). New accounts cannot be created.`,
    };
  }

  // 3. Enforce 1 SA ID -> 1 Profile
  const existingIdentity = await getIdentityBySaIdHash(saIdHash);
  if (existingIdentity && existingIdentity.email !== email) {
    return {
      ok: false,
      error: `This South African ID is already linked to another verified profile (${existingIdentity.email}). Sign in with that account.`,
    };
  }

  try {
    const cred = await createUserWithEmailAndPassword(firebaseAuth, email, params.password);
    await updateProfile(cred.user, { displayName: params.displayName.trim() });
    await sendEmailVerification(cred.user).catch(() => undefined);

    await saveVerifiedIdentity({
      saIdHash,
      maskedSaId: masked,
      uid: cred.user.uid,
      email,
      phone: params.phone.trim(),
      fullName: params.displayName.trim(),
      role: params.role,
      gender: saCheck.gender,
      dateOfBirth: saCheck.dateOfBirth,
      saIdVerified: true,
      status: 'active',
      createdAt: new Date().toISOString(),
    });

    return {
      ok: true,
      user: {
        uid: cred.user.uid,
        email,
        displayName: params.displayName.trim(),
        role: params.role,
        emailVerified: cred.user.emailVerified,
        mfaVerified: params.role === 'customer',
        saIdHash,
        maskedSaId: masked,
        saIdVerified: true,
        provider: 'firebase_email',
      },
    };
  } catch (err: any) {
    return {
      ok: false,
      error: err?.message || 'Firebase registration failed.',
    };
  }
}

export async function signInWithRealFirebase(params: {
  email: string;
  password: string;
  saIdNumber: string;
  role: Role;
}): Promise<{ ok: boolean; user?: AuthUser; error?: string }> {
  if (!isFirebaseConfigured || !firebaseAuth) {
    return {
      ok: false,
      error: 'Firebase Auth is not configured. Set VITE_FIREBASE_API_KEY in .env.',
    };
  }

  const saCheck = validateSouthAfricanId(params.saIdNumber);
  if (!saCheck.valid || !saCheck.normalized) {
    return { ok: false, error: saCheck.error || 'Valid 13-digit South African ID is required to sign in.' };
  }

  const saIdHash = await hashSaId(saCheck.normalized);
  const ban = await checkIfSaIdBanned(saIdHash);
  if (ban) {
    return {
      ok: false,
      error: `Account permanently banned (${ban.reason}). Access denied.`,
    };
  }

  try {
    const cred = await signInWithEmailAndPassword(
      firebaseAuth,
      params.email.trim().toLowerCase(),
      params.password
    );
    const identity = await getIdentityBySaIdHash(saIdHash);
    if (identity && identity.status === 'banned_scammer') {
      await firebaseSignOut(firebaseAuth);
      return { ok: false, error: 'This South African ID is permanently banned.' };
    }

    return {
      ok: true,
      user: {
        uid: cred.user.uid,
        email: cred.user.email || params.email,
        displayName: cred.user.displayName || identity?.fullName || params.email.split('@')[0],
        role: identity?.role || params.role,
        emailVerified: cred.user.emailVerified,
        mfaVerified: (identity?.role || params.role) === 'customer',
        saIdHash,
        maskedSaId: maskSaId(saCheck.normalized),
        saIdVerified: true,
        provider: 'firebase_email',
      },
    };
  } catch (err: any) {
    return {
      ok: false,
      error: err?.message || 'Invalid email or password.',
    };
  }
}

export async function signInWithRealGoogle(params: {
  saIdNumber: string;
  role: Role;
}): Promise<{ ok: boolean; user?: AuthUser; error?: string }> {
  if (!isFirebaseConfigured || !firebaseAuth) {
    return {
      ok: false,
      error: 'Firebase Auth is not configured for Google Sign-In.',
    };
  }

  const saCheck = validateSouthAfricanId(params.saIdNumber);
  if (!saCheck.valid || !saCheck.normalized || !saCheck.gender || !saCheck.dateOfBirth) {
    return {
      ok: false,
      error: saCheck.error || 'Enter your 13-digit South African ID before signing in with Google.',
    };
  }

  const saIdHash = await hashSaId(saCheck.normalized);
  const masked = maskSaId(saCheck.normalized);

  const ban = await checkIfSaIdBanned(saIdHash);
  if (ban) {
    return {
      ok: false,
      error: `This South African ID (${ban.maskedSaId}) is permanently banned (${ban.reason}). Google Sign-In blocked.`,
    };
  }

  try {
    const cred = await signInWithPopup(firebaseAuth, googleProvider);
    const email = (cred.user.email || '').toLowerCase();
    const displayName = cred.user.displayName || email.split('@')[0] || 'SwiftMoto User';

    const existingById = await getIdentityBySaIdHash(saIdHash);
    if (existingById && existingById.status === 'banned_scammer') {
      await firebaseSignOut(firebaseAuth);
      return { ok: false, error: 'This South African ID is permanently banned.' };
    }
    if (existingById && existingById.email !== email) {
      await firebaseSignOut(firebaseAuth);
      return {
        ok: false,
        error: `This South African ID is already linked to ${existingById.email}. Cannot create another account.`,
      };
    }

    const existingByUid = await getIdentityByUid(cred.user.uid);
    if (!existingByUid) {
      await saveVerifiedIdentity({
        saIdHash,
        maskedSaId: masked,
        uid: cred.user.uid,
        email,
        phone: cred.user.phoneNumber || '',
        fullName: displayName,
        role: params.role,
        gender: saCheck.gender,
        dateOfBirth: saCheck.dateOfBirth,
        saIdVerified: true,
        status: 'active',
        createdAt: new Date().toISOString(),
      });
    }

    return {
      ok: true,
      user: {
        uid: cred.user.uid,
        email,
        displayName,
        role: existingById?.role || params.role,
        emailVerified: cred.user.emailVerified,
        mfaVerified: (existingById?.role || params.role) === 'customer',
        saIdHash,
        maskedSaId: masked,
        saIdVerified: true,
        provider: 'firebase_google',
      },
    };
  } catch (err: any) {
    return {
      ok: false,
      error: err?.message || 'Google Sign-In failed or was cancelled.',
    };
  }
}

export async function signOutFirebase(): Promise<void> {
  if (firebaseAuth) {
    await firebaseSignOut(firebaseAuth).catch(() => undefined);
  }
}
