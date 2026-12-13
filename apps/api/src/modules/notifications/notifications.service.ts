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
}
