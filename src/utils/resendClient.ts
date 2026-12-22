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
  mode: 'resend' | 'simulation';
  id: string;
}

export async function sendPassengerEmail(
  payload: PassengerEmailRequest
): Promise<PassengerEmailResult> {
  const isLocalPreview =
    typeof window !== 'undefined' &&
    (window.location.hostname === '127.0.0.1' || window.location.hostname === 'localhost');

  if (!isLocalPreview) {
    try {
      const response = await fetch('/api/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        const data = await response.json();
        return {
          ok: Boolean(data?.ok),
          mode: data?.mode === 'resend' ? 'resend' : 'simulation',
          id: data?.id || `local-${Date.now()}`,
        };
      }
    } catch {
      // Fall back to local simulation when serverless handler is unavailable
    }
  }

  return {
    ok: true,
    mode: 'simulation',
    id: `sim-${Date.now()}`,
  };
}
