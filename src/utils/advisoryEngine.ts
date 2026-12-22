import { Driver, Order } from '../types';
import { BannedIdentityRecord } from './database';

export interface AdvisoryInsight {
  id: string;
  category: 'driver_advice' | 'pricing_rule' | 'safety_rule' | 'demand_insight';
  severity: 'info' | 'warning' | 'critical';
  title: string;
  recommendation: string;
  metric: string;
}

export function generateDriverAndRuleInsights(params: {
  drivers: Driver[];
  rides: Order[];
  bannedIdentities: BannedIdentityRecord[];
}): AdvisoryInsight[] {
  const { drivers, rides, bannedIdentities } = params;
  const insights: AdvisoryInsight[] = [];

  // 1. Scammer & SA ID Blacklist Insight
  if (bannedIdentities.length > 0) {
    insights.push({
      id: 'adv-scammer-shield',
      category: 'safety_rule',
      severity: 'critical',
      title: 'SA ID Scammer Blacklist Active',
      recommendation:
        'Permanently banned South African IDs are blocked across all emails, phone numbers, and Google logins.',
      metric: `${bannedIdentities.length} Banned SA ID${bannedIdentities.length === 1 ? '' : 's'}`,
    });
  } else {
    insights.push({
      id: 'adv-scammer-clean',
      category: 'safety_rule',
      severity: 'info',
      title: 'SA ID Identity Verification Enforced',
      recommendation:
        'Every driver and passenger profile requires a Luhn-verified 13-digit South African ID before transacting.',
      metric: '0 Banned IDs',
    });
  }

  // 2. Unresponsive Passenger Timeout Rule Insight
  const timeoutCancels = rides.filter((r) =>
    (r.cancellationReason || '').toLowerCase().includes('timeout') ||
    (r.cancellationReason || '').toLowerCase().includes('unresponsive')
  ).length;

  if (timeoutCancels > 0) {
    insights.push({
      id: 'adv-comm-rule',
      category: 'driver_advice',
      severity: 'warning',
      title: 'Communication Timeout Rule Triggered',
      recommendation:
        'Send your automated ETA greeting immediately upon accepting so the 2-minute reply timer protects your time.',
      metric: `${timeoutCancels} Timeout Cancel${timeoutCancels === 1 ? '' : 's'}`,
    });
  }

  // 3. Mid-Pickup Cancellation & Reliability Insight
  const highRiskDrivers = drivers.filter((d) => (d.midPickupCancelCount || 0) >= 1);
  if (highRiskDrivers.length > 0) {
    insights.push({
      id: 'adv-mid-cancel',
      category: 'pricing_rule',
      severity: 'warning',
      title: 'Mid-Pickup Cancellation Guard',
      recommendation:
        'Confirm fare satisfaction and passenger payment before starting pickup. 2+ mid-pickup cancels trigger auto-suspension.',
      metric: `${highRiskDrivers.length} Driver${highRiskDrivers.length === 1 ? '' : 's'} Warned`,
    });
  }

  // 4. Real Ride Demand & Comfort Pricing Insight
  if (rides.length > 0) {
    const suburbCounts: Record<string, number> = {};
    let totalFare = 0;
    rides.forEach((r) => {
      suburbCounts[r.pickupSuburb] = (suburbCounts[r.pickupSuburb] || 0) + 1;
      totalFare += r.totalZar || 0;
    });
    const topSuburb = Object.entries(suburbCounts).sort((a, b) => b[1] - a[1])[0];
    const avgFare = Math.round(totalFare / rides.length);

    insights.push({
      id: 'adv-demand-suburb',
      category: 'demand_insight',
      severity: 'info',
      title: `Top Pickup Zone: ${topSuburb[0]}`,
      recommendation: `Position near ${topSuburb[0]} for fastest bookings. Average recorded ride fare is R${avgFare}.`,
      metric: `${rides.length} Recorded Ride${rides.length === 1 ? '' : 's'}`,
    });
  } else {
    insights.push({
      id: 'adv-awaiting-rides',
      category: 'driver_advice',
      severity: 'info',
      title: 'Real Database Ready for Live Trips',
      recommendation:
        'No fake rides are seeded. Insights will dynamically adapt as real passengers book and complete rides.',
      metric: '0 Live Rides',
    });
  }

  // 5. Women-Only Fleet Coverage Insight
  const womenOnlyDrivers = drivers.filter((d) => d.womenOnlyMode && d.accountStatus !== 'suspended_under_review');
  insights.push({
    id: 'adv-women-only',
    category: 'driver_advice',
    severity: 'info',
    title: 'Women-Only Safety Coverage',
    recommendation:
      womenOnlyDrivers.length > 0
        ? 'Women-Only drivers are active and empowered to reject male companions or set custom fares.'
        : 'No Women-Only drivers are currently registered. Female drivers can enable Women-Only Mode in Driver Setup.',
    metric: `${womenOnlyDrivers.length} Women-Only Driver${womenOnlyDrivers.length === 1 ? '' : 's'}`,
  });

  return insights;
}
