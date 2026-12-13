export interface CreateQuoteDto {
  pickupAddress: string;
  pickupSuburb: string;
  pickupLat: number;
  pickupLng: number;
  dropoffAddress: string;
  dropoffSuburb: string;
  dropoffLat: number;
  dropoffLng: number;
  packageSize: 'small' | 'medium' | 'large';
  isImmediate: boolean;
}

export interface QuoteResult {
  quoteId: string;
  distanceKm: number;
  baseFareZar: number;
  sizeFeeZar: number;
  rushFeeZar: number;
  totalZar: number;
  etaMinutes: number;
  signatureHash: string;
  expiresAt: string;
}
