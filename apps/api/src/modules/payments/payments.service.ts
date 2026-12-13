import * as crypto from 'crypto';
import { CreateCheckoutSessionDto, PaymentWebhookPayload, RefundRequestDto } from './dto/payments.dto';

export interface PaymentSessionRecord {
  sessionId: string;
  orderId: string;
  amountZar: number;
  idempotencyKey: string;
  status: 'pending' | 'paid' | 'failed' | 'refunded';
  checkoutUrl: string;
  createdAt: string;
}

export class PaymentsService {
  private readonly webhookSecret = process.env.PAYMENT_WEBHOOK_SECRET || 'swiftmoto_payment_webhook_hmac_secret_2026';
  private sessions: Map<string, PaymentSessionRecord> = new Map();
  private processedEventIds: Set<string> = new Set();
  private idempotencyKeys: Map<string, PaymentSessionRecord> = new Map();

  /**
   * Creates a hosted payment checkout session with idempotency
   */
  public createCheckoutSession(dto: CreateCheckoutSessionDto): PaymentSessionRecord {
    // 1. Idempotency Check
    if (this.idempotencyKeys.has(dto.idempotencyKey)) {
      return this.idempotencyKeys.get(dto.idempotencyKey)!;
    }

    const sessionId = 'cs_' + crypto.randomBytes(16).toString('hex');
    const checkoutUrl = `https://checkout.swiftmoto.co.za/pay/${sessionId}?return_url=${encodeURIComponent(dto.returnUrl)}`;

    const sessionRecord: PaymentSessionRecord = {
      sessionId,
      orderId: dto.orderId,
      amountZar: dto.amountZar,
      idempotencyKey: dto.idempotencyKey,
      status: 'pending',
      checkoutUrl,
      createdAt: new Date().toISOString(),
    };

    this.sessions.set(sessionId, sessionRecord);
    this.idempotencyKeys.set(dto.idempotencyKey, sessionRecord);
    return sessionRecord;
  }

  /**
   * Generates webhook HMAC signature (For testing & provider simulation)
   */
  public signWebhookPayload(payload: PaymentWebhookPayload): string {
    const raw = `${payload.eventId}:${payload.orderId}:${payload.transactionRef}:${payload.amountZar}:${payload.paymentStatus}:${payload.timestamp}`;
    return crypto.createHmac('sha256', this.webhookSecret).update(raw).digest('hex');
  }

  /**
   * Processes incoming payment webhook with HMAC verification & fraud checks
   */
  public processWebhook(
    payload: PaymentWebhookPayload,
    receivedSignature: string,
    expectedOrderAmountZar: number
  ): { success: boolean; error?: string; orderStatus: string } {
    // 1. Duplicate-Webhook / Replay Attack Check
    if (this.processedEventIds.has(payload.eventId)) {
      return { success: true, error: 'Duplicate webhook event already processed (Idempotent OK).', orderStatus: 'paid' };
    }

    // 2. Cryptographic Signature Verification
    const expectedSig = this.signWebhookPayload(payload);
    const sigMatches = crypto.timingSafeEqual(
      Buffer.from(expectedSig, 'hex'),
      Buffer.from(receivedSignature, 'hex')
    );

    if (!sigMatches) {
      return { success: false, error: 'Invalid HMAC webhook signature.', orderStatus: 'payment_pending' };
    }

    // 3. Amount Discrepancy & Fraud Check (Server-Side Price Comparison)
    if (Math.abs(payload.amountZar - expectedOrderAmountZar) > 0.01) {
      return {
        success: false,
        error: `Amount mismatch fraud: Webhook paid R${payload.amountZar}, expected R${expectedOrderAmountZar}.`,
        orderStatus: 'failed',
      };
    }

    // 4. Mark Event as Processed
    this.processedEventIds.add(payload.eventId);

    if (payload.paymentStatus === 'COMPLETE') {
      return { success: true, orderStatus: 'paid' };
    } else {
      return { success: false, error: 'Payment status was not completed.', orderStatus: 'failed' };
    }
  }

  /**
   * Processes a refund (Requires step-up authentication validation)
   */
  public processRefund(
    dto: RefundRequestDto,
    isStepUpValid: boolean
  ): { success: boolean; refundRef?: string; error?: string } {
    if (!isStepUpValid) {
      return { success: false, error: 'Step-up re-authentication required for refunds.' };
    }

    const refundRef = 'ref_' + crypto.randomBytes(12).toString('hex');
    return {
      success: true,
      refundRef,
    };
  }
}
