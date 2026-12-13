export interface CreateCheckoutSessionDto {
  orderId: string;
  amountZar: number;
  customerEmail: string;
  customerName: string;
  idempotencyKey: string;
  returnUrl: string;
  cancelUrl: string;
}

export interface PaymentWebhookPayload {
  eventId: string;
  orderId: string;
  transactionRef: string;
  amountZar: number;
  paymentStatus: 'COMPLETE' | 'FAILED' | 'CANCELLED';
  timestamp: string;
}

export interface RefundRequestDto {
  orderId: string;
  amountZar: number;
  reason: string;
  stepUpToken: string;
  requestedBy: string;
}
