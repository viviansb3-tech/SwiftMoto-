import * as crypto from 'crypto';
import { CreateQuoteDto, QuoteResult } from './dto/create-quote.dto';

export class QuotesService {
  private readonly hmacSecret = process.env.QUOTE_SECRET || 'swiftmoto_hmac_quote_signing_key_2026';
  private readonly baseKmAllowance = 3.0;
  private readonly baseFareZar = 35.0;
  private readonly perKmRateZar = 8.5;

  /**
   * Calculates Great-Circle Haversine distance with Bloemfontein road factor (1.20x)
   */
  public calculateDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Earth radius in km
    const dLat = this.deg2rad(lat2 - lat1);
    const dLon = this.deg2rad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const straightLineKm = R * c;

    // Apply Bloemfontein street grid winding multiplier (1.20x)
    const roadDistance = straightLineKm * 1.20;
    return Math.max(1.0, Math.round(roadDistance * 10) / 10);
  }

  /**
   * Computes deterministic quote with size surcharges, rush fees, and cryptographic signature
   */
  public calculateQuote(dto: CreateQuoteDto): QuoteResult {
    const distanceKm = this.calculateDistanceKm(
      dto.pickupLat,
      dto.pickupLng,
      dto.dropoffLat,
      dto.dropoffLng
    );

    // 1. Distance fare calculation
    const extraKm = Math.max(0, distanceKm - this.baseKmAllowance);
    const distanceFare = this.baseFareZar + (extraKm * this.perKmRateZar);

    // 2. Package size fee
    let sizeFee = 0;
    if (dto.packageSize === 'medium') sizeFee = 15;
    if (dto.packageSize === 'large') sizeFee = 30;

    // 3. Rush / Immediate dispatch fee
    const rushFee = dto.isImmediate ? 0 : 0; // Standard on-demand pricing

    const totalZar = Math.round((distanceFare + sizeFee + rushFee) * 100) / 100;
    const etaMinutes = Math.min(60, Math.max(20, Math.round(15 + distanceKm * 2.2)));

    const quoteId = crypto.randomUUID();
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString(); // 15 min validity

    // Generate tamper-evident HMAC signature
    const payload = `${quoteId}:${distanceKm}:${totalZar}:${expiresAt}:${dto.pickupSuburb}:${dto.dropoffSuburb}`;
    const signatureHash = crypto
      .createHmac('sha256', this.hmacSecret)
      .update(payload)
      .digest('hex');

    return {
      quoteId,
      distanceKm,
      baseFareZar: Math.round(distanceFare * 100) / 100,
      sizeFeeZar: sizeFee,
      rushFeeZar: rushFee,
      totalZar,
      etaMinutes,
      signatureHash,
      expiresAt,
    };
  }

  /**
   * Validates client quote signature before order booking
   */
  public verifyQuoteSignature(
    quoteId: string,
    distanceKm: number,
    totalZar: number,
    expiresAt: string,
    pickupSuburb: string,
    dropoffSuburb: string,
    receivedSignature: string
  ): boolean {
    // Expiry check
    if (new Date(expiresAt).getTime() < Date.now()) {
      return false;
    }

    const payload = `${quoteId}:${distanceKm}:${totalZar}:${expiresAt}:${pickupSuburb}:${dropoffSuburb}`;
    const expectedHash = crypto
      .createHmac('sha256', this.hmacSecret)
      .update(payload)
      .digest('hex');

    return crypto.timingSafeEqual(
      Buffer.from(expectedHash, 'hex'),
      Buffer.from(receivedSignature, 'hex')
    );
  }

  private deg2rad(deg: number): number {
    return deg * (Math.PI / 180);
  }
}
