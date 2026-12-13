import * as crypto from 'crypto';

export type SubscriptionTier = 'pay_as_you_go' | 'swift_starter' | 'swift_growth';

export interface SubscriptionPlanConfig {
  tier: SubscriptionTier;
  name: string;
  monthlyFeeZar: number;
  quotaDeliveries: number;
  overflowDiscountPercent: number;
}

export interface TaxInvoice {
  invoiceNumber: string;
  organisationId: string;
  billingPeriod: string;
  basePlanFeeZar: number;
  quotaDeliveries: number;
  usedDeliveries: number;
  overflowDeliveries: number;
  overflowCostZar: number;
  subtotalZar: number;
  vat15PercentZar: number;
  totalZar: number;
  issuedAt: string;
}

export class SubscriptionsService {
  private readonly plans: Record<SubscriptionTier, SubscriptionPlanConfig> = {
    pay_as_you_go: {
      tier: 'pay_as_you_go',
      name: 'Pay-As-You-Go',
      monthlyFeeZar: 0,
      quotaDeliveries: 0,
      overflowDiscountPercent: 0,
    },
    swift_starter: {
      tier: 'swift_starter',
      name: 'Swift Starter',
      monthlyFeeZar: 950.0,
      quotaDeliveries: 25,
      overflowDiscountPercent: 10,
    },
    swift_growth: {
      tier: 'swift_growth',
      name: 'Swift Growth',
      monthlyFeeZar: 2450.0,
      quotaDeliveries: 70,
      overflowDiscountPercent: 18,
    },
  };

  /**
   * Calculates delivery charge under merchant subscription rules
   */
  public calculateMerchantTripCharge(
    tier: SubscriptionTier,
    standardTripCostZar: number,
    currentUsedDeliveriesInMonth: number
  ): { billedToQuota: boolean; chargedZar: number; discountAppliedPercent: number } {
    const plan = this.plans[tier] || this.plans.pay_as_you_go;

    // If within included monthly quota:
    if (currentUsedDeliveriesInMonth < plan.quotaDeliveries) {
      return {
        billedToQuota: true,
        chargedZar: 0.0,
        discountAppliedPercent: 100, // 100% covered by monthly plan
      };
    }

    // Overflow delivery with subscription discount
    const discount = plan.overflowDiscountPercent;
    const chargedZar = Math.round(standardTripCostZar * (1 - discount / 100) * 100) / 100;

    return {
      billedToQuota: false,
      chargedZar,
      discountAppliedPercent: discount,
    };
  }

  /**
   * Generates monthly 30-day consolidated tax statement with 15% South African VAT
   */
  public generateMonthlyInvoice(
    organisationId: string,
    tier: SubscriptionTier,
    totalDeliveriesCompletedInMonth: number,
    averageTripCostZar: number = 45.0,
    billingMonth: string = '2026-07'
  ): TaxInvoice {
    const plan = this.plans[tier] || this.plans.pay_as_you_go;
    const basePlanFee = plan.monthlyFeeZar;
    const overflowDeliveries = Math.max(0, totalDeliveriesCompletedInMonth - plan.quotaDeliveries);
    const discountedOverflowRate = averageTripCostZar * (1 - plan.overflowDiscountPercent / 100);
    const overflowCost = Math.round(overflowDeliveries * discountedOverflowRate * 100) / 100;

    const subtotal = Math.round((basePlanFee + overflowCost) * 100) / 100;
    const vat15 = Math.round(subtotal * 0.15 * 100) / 100;
    const total = Math.round((subtotal + vat15) * 100) / 100;

    const invoiceNumber = `INV-BFN-${billingMonth.replace('-', '')}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

    return {
      invoiceNumber,
      organisationId,
      billingPeriod: billingMonth,
      basePlanFeeZar: basePlanFee,
      quotaDeliveries: plan.quotaDeliveries,
      usedDeliveries: totalDeliveriesCompletedInMonth,
      overflowDeliveries,
      overflowCostZar: overflowCost,
      subtotalZar: subtotal,
      vat15PercentZar: vat15,
      totalZar: total,
      issuedAt: new Date().toISOString(),
    };
  }
}
