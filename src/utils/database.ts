import { doc, getDoc, setDoc, getDocs, collection } from 'firebase/firestore';
import { firestoreDb, isFirebaseConfigured } from './firebaseClient';
import { Driver, Gender, Order, Role } from '../types';

export interface VerifiedIdentityRecord {
  saIdHash: string;
  maskedSaId: string;
  uid: string;
  email: string;
  phone: string;
  fullName: string;
  role: Role;
  gender: Gender;
  dateOfBirth: string;
  saIdVerified: boolean;
  status: 'active' | 'banned_scammer';
  createdAt: string;
}

export interface BannedIdentityRecord {
  saIdHash: string;
  maskedSaId: string;
  lastKnownName: string;
  emails: string[];
  phones: string[];
  reason: string;
  reportedBy: string;
  bannedAt: string;
}

const DB_NAME = 'SwiftMotoDB';
const DB_VERSION = 1;

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('identities')) {
        db.createObjectStore('identities', { keyPath: 'saIdHash' });
      }
      if (!db.objectStoreNames.contains('banned_identities')) {
        db.createObjectStore('banned_identities', { keyPath: 'saIdHash' });
      }
      if (!db.objectStoreNames.contains('drivers')) {
        db.createObjectStore('drivers', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('rides')) {
        db.createObjectStore('rides', { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbGet<T>(storeName: string, key: string): Promise<T | undefined> {
  try {
    const db = await openDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readonly');
      const store = tx.objectStore(storeName);
      const req = store.get(key);
      req.onsuccess = () => resolve(req.result as T | undefined);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return undefined;
  }
}

async function idbGetAll<T>(storeName: string): Promise<T[]> {
  try {
    const db = await openDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readonly');
      const store = tx.objectStore(storeName);
      const req = store.getAll();
      req.onsuccess = () => resolve((req.result as T[]) || []);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

async function idbPut<T>(storeName: string, value: T): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).put(value);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Ignore IDB errors in restricted contexts
  }
}

async function idbReplaceAll<T>(storeName: string, items: T[]): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      store.clear();
      items.forEach((item) => store.put(item));
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Ignore IDB errors
  }
}

export async function checkIfSaIdBanned(saIdHash: string): Promise<BannedIdentityRecord | null> {
  const localBan = await idbGet<BannedIdentityRecord>('banned_identities', saIdHash);
  if (localBan) return localBan;

  if (isFirebaseConfigured && firestoreDb) {
    try {
      const snap = await getDoc(doc(firestoreDb, 'banned_identities', saIdHash));
      if (snap.exists()) {
        const remoteBan = snap.data() as BannedIdentityRecord;
        await idbPut('banned_identities', remoteBan);
        return remoteBan;
      }
    } catch {
      // Firestore rules may restrict unauthenticated reads before sign-in
    }
  }
  return null;
}

export async function getIdentityBySaIdHash(saIdHash: string): Promise<VerifiedIdentityRecord | null> {
  const local = await idbGet<VerifiedIdentityRecord>('identities', saIdHash);
  if (local) return local;

  if (isFirebaseConfigured && firestoreDb) {
    try {
      const snap = await getDoc(doc(firestoreDb, 'identities', saIdHash));
      if (snap.exists()) {
        const remote = snap.data() as VerifiedIdentityRecord;
        await idbPut('identities', remote);
        return remote;
      }
    } catch {
      // ignore
    }
  }
  return null;
}

export async function getIdentityByUid(uid: string): Promise<VerifiedIdentityRecord | null> {
  const all = await idbGetAll<VerifiedIdentityRecord>('identities');
  return all.find((item) => item.uid === uid) || null;
}

export async function saveVerifiedIdentity(record: VerifiedIdentityRecord): Promise<void> {
  await idbPut('identities', record);
  if (isFirebaseConfigured && firestoreDb) {
    try {
      await setDoc(doc(firestoreDb, 'identities', record.saIdHash), record, { merge: true });
    } catch {
      // ignore if offline or unauthenticated
    }
  }
}

export async function banIdentityAsScammer(params: {
  saIdHash: string;
  maskedSaId: string;
  fullName: string;
  email?: string;
  phone?: string;
  reason: string;
  reportedBy: string;
}): Promise<BannedIdentityRecord> {
  const existing = await idbGet<BannedIdentityRecord>('banned_identities', params.saIdHash);
  const emails = Array.from(new Set([...(existing?.emails || []), ...(params.email ? [params.email] : [])]));
  const phones = Array.from(new Set([...(existing?.phones || []), ...(params.phone ? [params.phone] : [])]));

  const banRecord: BannedIdentityRecord = {
    saIdHash: params.saIdHash,
    maskedSaId: params.maskedSaId,
    lastKnownName: params.fullName,
    emails,
    phones,
    reason: params.reason,
    reportedBy: params.reportedBy,
    bannedAt: new Date().toISOString(),
  };

  await idbPut('banned_identities', banRecord);

  const identity = await getIdentityBySaIdHash(params.saIdHash);
  if (identity) {
    await saveVerifiedIdentity({ ...identity, status: 'banned_scammer' });
  }

  if (isFirebaseConfigured && firestoreDb) {
    try {
      await setDoc(doc(firestoreDb, 'banned_identities', params.saIdHash), banRecord, { merge: true });
    } catch {
      // ignore if offline
    }
  }

  return banRecord;
}

export async function loadAllBannedIdentities(): Promise<BannedIdentityRecord[]> {
  const local = await idbGetAll<BannedIdentityRecord>('banned_identities');
  if (isFirebaseConfigured && firestoreDb) {
    try {
      const snaps = await getDocs(collection(firestoreDb, 'banned_identities'));
      const remote = snaps.docs.map((d) => d.data() as BannedIdentityRecord);
      if (remote.length > 0) {
        await idbReplaceAll('banned_identities', remote);
        return remote;
      }
    } catch {
      // ignore
    }
  }
  return local;
}

export async function loadAllIdentities(): Promise<VerifiedIdentityRecord[]> {
  return idbGetAll<VerifiedIdentityRecord>('identities');
}

export async function saveDriversToDb(drivers: Driver[]): Promise<void> {
  await idbReplaceAll('drivers', drivers);
}

export async function loadDriversFromDb(): Promise<Driver[]> {
  return idbGetAll<Driver>('drivers');
}

export async function saveRidesToDb(rides: Order[]): Promise<void> {
  await idbReplaceAll('rides', rides);
}

export async function loadRidesFromDb(): Promise<Order[]> {
  return idbGetAll<Order>('rides');
}
