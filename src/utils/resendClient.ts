export interface PassengerEmailRequest {
  to: string;
  type: 'otp' | 'driver_message' | 'status_update';
  trackingNumber: string;
  recipientName?: string;
  otpCode?: string;
  driverName?: string;
  message?: string;
}

export interface PassengerEmailResult {
  ok: boolean;
  mode: 'resend' | 'unconfigured';
  id: string;
  error?: string;
}

export async function sendPassengerEmail(
  payload: PassengerEmailRequest
): Promise<PassengerEmailResult> {
  try {
    const response = await fetch('/api/send-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const data = await response.json().catch(() => ({}));
    if (response.ok && data?.ok && data?.mode === 'resend') {
      return {
        ok: true,
        mode: 'resend',
        id: data.id || `resend-${Date.now()}`,
      };
    }

    return {
      ok: false,
      mode: 'unconfigured',
      id: '',
      error: data?.error || 'RESEND_API_KEY is not configured on the email endpoint.',
    };
  } catch {
    return {
      ok: false,
      mode: 'unconfigured',
      id: '',
      error: 'Email endpoint (/api/send-email) is unreachable in this environment.',
    };
  }
}
