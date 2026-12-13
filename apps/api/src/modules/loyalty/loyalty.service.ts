import * as crypto from 'crypto';

export interface LoyaltyWallet {
  userId: string;
  pointsBalance: number;
  lifetimePointsEarned: number;
  referralCode: string;
  referralCount: number;
}

export interface VoucherRedemption {
  voucherCode: string;
  discountZar: number;
  pointsDeducted: number;
  expiresAt: string;
}

export class LoyaltyService {
  private wallets: Map<string, LoyaltyWallet> = new Map();

  public getOrCreateWallet(userId: string, userName: string): LoyaltyWallet {
    if (!this.wallets.has(userId)) {
      const cleanName = userName.split(' ')[0].toUpperCase().replace(/[^A-Z]/g, '');
      const code = `SWIFT-${cleanName || 'REWARD'}-20`;
      this.wallets.set(userId, {
        userId,
        pointsBalance: 0,
        lifetimePointsEarned: 0,
        referralCode: code,
        referralCount: 0,
      });
    }
    return this.wallets.get(userId)!;
  }

  /**
   * Accrues 10 points per R10 spent on completed orders
   */
  public creditPointsForTrip(userId: string, tripAmountZar: number): number {
    const wallet = this.getOrCreateWallet(userId, 'Customer');
    const pointsToAdd = Math.floor(tripAmountZar / 10) * 10;
    wallet.pointsBalance += pointsToAdd;
    wallet.lifetimePointsEarned += pointsToAdd;
    return pointsToAdd;
  }

  /**
   * Redeems 500 points for an R50 Delivery Voucher
   */
  public redeemVoucher(userId: string): { success: boolean; voucher?: VoucherRedemption; error?: string } {
    const wallet = this.getOrCreateWallet(userId, 'Customer');
    const requiredPoints = 500;

    if (wallet.pointsBalance < requiredPoints) {
      return {
        success: false,
        error: `Insufficient points. You have ${wallet.pointsBalance} pts, but ${requiredPoints} pts are required for an R50 voucher.`,
      };
    }

    wallet.pointsBalance -= requiredPoints;
    const voucherCode = 'VCH-BFN-' + crypto.randomBytes(3).toString('hex').toUpperCase();
    const expiresAt = new Date(Date.now() + 30 * 86400 * 1000).toISOString();

    return {
      success: true,
      voucher: {
        voucherCode,
        discountZar: 50.0,
        pointsDeducted: requiredPoints,
        expiresAt,
      },
    };
  }

  /**
   * Processes a successful referral conversion
   */
  public rewardReferrer(referrerUserId: string): { rewardPoints: number; rewardZar: number } {
    const wallet = this.getOrCreateWallet(referrerUserId, 'Referrer');
    wallet.pointsBalance += 100;
    wallet.lifetimePointsEarned += 100;
    wallet.referralCount += 1;
    return { rewardPoints: 100, rewardZar: 20.0 };
  }
}
