import { Gender } from '../types';

export interface SaIdValidationResult {
  valid: boolean;
  error?: string;
  normalized?: string;
  dateOfBirth?: string;
  gender?: Gender;
  citizenship?: 'SA Citizen' | 'Permanent Resident';
  age?: number;
}

function luhnCheck13(digits: string): boolean {
  let sum = 0;
  for (let i = 0; i < 13; i++) {
    let digit = Number(digits[i]);
    if (i % 2 === 1) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
  }
  return sum % 10 === 0;
}

export function validateSouthAfricanId(rawId: string): SaIdValidationResult {
  const normalized = rawId.replace(/\s+/g, '');
  if (!/^\d{13}$/.test(normalized)) {
    return { valid: false, error: 'South African ID must be exactly 13 digits.' };
  }

  const yy = Number(normalized.slice(0, 2));
  const mm = Number(normalized.slice(2, 4));
  const dd = Number(normalized.slice(4, 6));
  const genderSeq = Number(normalized.slice(6, 10));
  const citizenDigit = normalized[10];

  if (mm < 1 || mm > 12 || dd < 1 || dd > 31) {
    return { valid: false, error: 'Invalid birth date in South African ID.' };
  }

  const currentYearTwoDigits = new Date().getFullYear() % 100;
  const fullYear = yy <= currentYearTwoDigits ? 2000 + yy : 1900 + yy;
  const dob = new Date(fullYear, mm - 1, dd);
  if (dob.getMonth() !== mm - 1 || dob.getDate() !== dd) {
    return { valid: false, error: 'Calendar date in South African ID is invalid.' };
  }

  const today = new Date();
  let age = today.getFullYear() - fullYear;
  const mDiff = today.getMonth() - (mm - 1);
  if (mDiff < 0 || (mDiff === 0 && today.getDate() < dd)) {
    age--;
  }
  if (age < 18) {
    return { valid: false, error: 'Account holder must be at least 18 years old.' };
  }

  if (citizenDigit !== '0' && citizenDigit !== '1') {
    return { valid: false, error: 'Invalid citizenship digit in South African ID.' };
  }

  if (!luhnCheck13(normalized)) {
    return { valid: false, error: 'Invalid South African ID checksum.' };
  }

  const gender: Gender = genderSeq >= 5000 ? 'male' : 'female';
  const citizenship = citizenDigit === '0' ? 'SA Citizen' : 'Permanent Resident';
  const dateOfBirth = `${fullYear}-${String(mm).padStart(2, '0')}-${String(dd).padStart(2, '0')}`;

  return {
    valid: true,
    normalized,
    dateOfBirth,
    gender,
    citizenship,
    age,
  };
}

export async function hashSaId(normalizedId: string): Promise<string> {
  const clean = normalizedId.replace(/\s+/g, '');
  const data = new TextEncoder().encode(`swiftmoto-sa-id:${clean}`);
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const digest = await window.crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return `sa-${clean.slice(0, 6)}-${clean.slice(-4)}`;
}

export function maskSaId(normalizedId?: string): string {
  if (!normalizedId || normalizedId.length < 10) return 'Verified ID';
  return `${normalizedId.slice(0, 6)} •••• ${normalizedId.slice(-3)}`;
}
