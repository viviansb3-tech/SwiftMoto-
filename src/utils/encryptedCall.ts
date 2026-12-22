export type CallRole = 'driver' | 'client';
export type CallStatus = 'idle' | 'initializing' | 'ringing' | 'incoming' | 'connected' | 'ended';

export interface EncryptedCallSession {
  callId: string;
  orderId: string;
  trackingNumber: string;
  callerRole: CallRole;
  peerName: string;
  maskedPeerPhone: string;
  status: CallStatus;
  sasCode: string;
  cipherSuite: string;
  startedAt?: number;
  micActive: boolean;
}

export function maskPhoneNumber(phone?: string): string {
  if (!phone) return 'Protected Line';
  const digits = phone.replace(/\s+/g, '');
  if (digits.length <= 4) return '••••';
  return `${digits.slice(0, 3)} ••• ••${digits.slice(-2)}`;
}

export async function generateEcdhSession(): Promise<{
  keyPair: CryptoKeyPair | null;
  publicKeyFingerprint: string;
  sasCode: string;
}> {
  if (typeof window === 'undefined' || !window.crypto?.subtle) {
    const fallback = Math.floor(1000 + Math.random() * 9000).toString();
    return {
      keyPair: null,
      publicKeyFingerprint: 'ECDH-P256-SIM',
      sasCode: fallback,
    };
  }

  const keyPair = await window.crypto.subtle.generateKey(
    { name: 'ECDH', namedCurve: 'P-256' },
    false,
    ['deriveBits']
  );

  const exported = await window.crypto.subtle.exportKey('jwk', keyPair.publicKey);
  const rawString = `${exported.x || ''}:${exported.y || ''}`;
  const encoded = new TextEncoder().encode(rawString);
  const digest = await window.crypto.subtle.digest('SHA-256', encoded);
  const bytes = new Uint8Array(digest);
  const sasNum = ((bytes[0] << 8) | bytes[1]) % 9000 + 1000;
  const fingerprint = Array.from(bytes.slice(0, 6))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();

  return {
    keyPair,
    publicKeyFingerprint: fingerprint,
    sasCode: sasNum.toString(),
  };
}

export function createEncryptedPeerConnection(): RTCPeerConnection | null {
  if (typeof window === 'undefined' || typeof RTCPeerConnection === 'undefined') {
    return null;
  }
  return new RTCPeerConnection({
    iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
  });
}

export async function acquireMicStream(): Promise<MediaStream | null> {
  if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
    return null;
  }
  try {
    return await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
      video: false,
    });
  } catch {
    return null;
  }
}
