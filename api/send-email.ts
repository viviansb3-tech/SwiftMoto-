export interface EmailRequestPayload {
  to: string;
  type: 'otp' | 'driver_message' | 'status_update';
  trackingNumber: string;
  recipientName?: string;
  otpCode?: string;
  driverName?: string;
  message?: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method not allowed' });
    return;
  }

  const body: EmailRequestPayload = req.body || {};
  const to = String(body.to || '').trim();
  const trackingNumber = String(body.trackingNumber || 'SM-DISPATCH').trim().slice(0, 40);
  const type = body.type || 'status_update';

  if (!isValidEmail(to)) {
    res.status(400).json({ ok: false, error: 'Valid recipient email is required' });
    return;
  }

  const recipientName = escapeHtml(String(body.recipientName || 'Passenger').slice(0, 80));
  const driverName = escapeHtml(String(body.driverName || 'Your SwiftMoto Rider').slice(0, 80));
  const otpCode = escapeHtml(String(body.otpCode || '').slice(0, 8));
  const customMessage = escapeHtml(String(body.message || '').slice(0, 800));

  let subject = `SwiftMoto Update • ${trackingNumber}`;
  let htmlBody = `<p>Hello ${recipientName},</p><p>${customMessage || 'Your SwiftMoto order has been updated.'}</p>`;

  if (type === 'otp') {
    subject = `SwiftMoto Verification OTP: ${otpCode} (${trackingNumber})`;
    htmlBody = `
      <div style="font-family:Arial,sans-serif;background:#012624;color:#ffffff;padding:24px;border-radius:12px;">
        <h2 style="color:#cbfffc;margin-top:0;">SwiftMoto Express Verification</h2>
        <p>Hello ${recipientName},</p>
        <p>Share this one-time passcode with your driver to verify pickup/handover for order <strong>${escapeHtml(trackingNumber)}</strong>:</p>
        <div style="font-size:28px;font-weight:bold;letter-spacing:6px;color:#cbfffc;background:#011d1c;padding:16px;border-radius:8px;text-align:center;">
          ${otpCode}
        </div>
        <p style="color:#bbc7c6;font-size:12px;margin-top:16px;">If you did not request this ride or delivery, please ignore this email.</p>
      </div>
    `;
  } else if (type === 'driver_message') {
    subject = `Message from ${driverName} • SwiftMoto (${trackingNumber})`;
    htmlBody = `
      <div style="font-family:Arial,sans-serif;background:#012624;color:#ffffff;padding:24px;border-radius:12px;">
        <h2 style="color:#cbfffc;margin-top:0;">SwiftMoto Driver Message</h2>
        <p>Hello ${recipientName},</p>
        <p><strong>${driverName}</strong> sent you a message regarding order <strong>${escapeHtml(trackingNumber)}</strong>:</p>
        <blockquote style="background:#003734;border-left:4px solid #cbfffc;padding:12px 16px;margin:16px 0;border-radius:6px;">
          ${customMessage}
        </blockquote>
      </div>
    `;
  }

  const apiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.RESEND_FROM_EMAIL || 'SwiftMoto <onboarding@resend.dev>';

  if (!apiKey) {
    res.status(200).json({
      ok: true,
      mode: 'simulation',
      id: `sim-${Date.now()}`,
      subject,
    });
    return;
  }

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [to],
        subject,
        html: htmlBody,
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      res.status(response.status).json({ ok: false, error: data?.message || 'Resend API error' });
      return;
    }

    res.status(200).json({ ok: true, mode: 'resend', id: data.id, subject });
  } catch (err: any) {
    res.status(500).json({ ok: false, error: err?.message || 'Failed to send email via Resend' });
  }
}
