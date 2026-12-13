import { QuotesService } from '../apps/api/src/modules/quotes/quotes.service';

describe('QuotesService — Spatial & Pricing Engine', () => {
  const service = new QuotesService();

  test('calculates correct road distance between Bloemfontein hubs', () => {
    // Westdene (-29.1107, 26.2041) to Universitas (-29.1180, 26.1820)
    const distanceKm = service.calculateDistanceKm(-29.1107, 26.2041, -29.1180, 26.1820);
    expect(distanceKm).toBeGreaterThan(2.0);
    expect(distanceKm).toBeLessThan(4.5);
  });

  test('computes deterministic pricing with size surcharges', () => {
    const quote = service.calculateQuote({
      pickupAddress: 'Mimosa Mall, 131 Kellner St',
      pickupSuburb: 'Westdene',
      pickupLat: -29.1107,
      pickupLng: 26.2041,
      dropoffAddress: '24 Paul Roux Ave',
      dropoffSuburb: 'Universitas',
      dropoffLat: -29.1180,
      dropoffLng: 26.1820,
      packageSize: 'medium',
      isImmediate: true,
    });

    expect(quote.quoteId).toBeDefined();
    expect(quote.sizeFeeZar).toBe(15);
    expect(quote.totalZar).toBeGreaterThanOrEqual(50.0);
    expect(quote.signatureHash).toBeDefined();
  });

  test('verifies valid HMAC signature and rejects tampered quotes', () => {
    const quote = service.calculateQuote({
      pickupAddress: 'Mimosa Mall',
      pickupSuburb: 'Westdene',
      pickupLat: -29.1107,
      pickupLng: 26.2041,
      dropoffAddress: '24 Paul Roux Ave',
      dropoffSuburb: 'Universitas',
      dropoffLat: -29.1180,
      dropoffLng: 26.1820,
      packageSize: 'small',
      isImmediate: true,
    });

    const isValid = service.verifyQuoteSignature(
      quote.quoteId,
      quote.distanceKm,
      quote.totalZar,
      quote.expiresAt,
      'Westdene',
      'Universitas',
      quote.signatureHash
    );
    expect(isValid).toBe(true);

    // Tampered price should fail verification
    const isTamperedValid = service.verifyQuoteSignature(
      quote.quoteId,
      quote.distanceKm,
      10.0, // Fraudulent price reduction
      quote.expiresAt,
      'Westdene',
      'Universitas',
      quote.signatureHash
    );
    expect(isTamperedValid).toBe(false);
  });
});
