import * as crypto from 'crypto';

export interface NotificationMessage {
  id: string;
  recipientId: string;
  recipientPhone?: string;
  recipientEmail?: string;
  channel: 'sms' | 'email' | 'in_app' | 'push';
  title: string;
  body: string;
  status: 'queued' | 'sent' | 'failed';
  attempts: number;
  createdAt: string;
}

export class NotificationsService {
  private queue: NotificationMessage[] = [];
  private sentLog: NotificationMessage[] = [];

  public enqueueNotification(
    recipientId: string,
    channel: 'sms' | 'email' | 'in_app' | 'push',
    title: string,
    body: string,
    contactInfo?: { phone?: string; email?: string }
  ): NotificationMessage {
    const msg: NotificationMessage = {
      id: crypto.randomUUID(),
      recipientId,
      recipientPhone: contactInfo?.phone,
      recipientEmail: contactInfo?.email,
      channel,
      title,
      body,
      status: 'queued',
      attempts: 0,
      createdAt: new Date().toISOString(),
    };

    this.queue.push(msg);
    // Process queue immediately in simulation
    this.processQueue();
    return msg;
  }

  private processQueue(): void {
    while (this.queue.length > 0) {
      const msg = this.queue.shift()!;
      msg.attempts += 1;
      msg.status = 'sent';
      this.sentLog.push(msg);
    }
  }

  public getSentNotifications(recipientId?: string): NotificationMessage[] {
    if (recipientId) {
      return this.sentLog.filter((n) => n.recipientId === recipientId);
    }
    return this.sentLog;
  }

  public async sendViaResend(params: {
    to: string;
    subject: string;
    html: string;
    recipientId: string;
  }): Promise<{ ok: boolean; mode: 'resend' | 'simulation'; id: string }> {
    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.RESEND_FROM_EMAIL || 'SwiftMoto <onboarding@resend.dev>';
    const record = this.enqueueNotification(
      params.recipientId,
      'email',
      params.subject,
      params.html,
      { email: params.to }
    );

    if (!apiKey) {
      return { ok: true, mode: 'simulation', id: record.id };
    }

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [params.to],
        subject: params.subject,
        html: params.html,
      }),
    });

    if (!res.ok) {
      throw new Error(`Resend delivery failed with status ${res.status}`);
    }

    const json = (await res.json()) as { id?: string };
    return { ok: true, mode: 'resend', id: json.id || record.id };
  }
}
