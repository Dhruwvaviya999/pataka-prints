import type { Coupon } from '../types';
import { CATEGORY_LABELS } from '../data/products';
import { formatDate, formatINR } from './format';
import type { PricedLine } from './pricing';

export interface CouponEvaluation {
  coupon: Coupon;
  status: 'available' | 'locked' | 'expired';
  /** Value of the items this coupon counts (all items, or one category). */
  eligibleSubtotal: number;
  /** What the coupon saves right now. 0 unless available. */
  discount: number;
  /** Rupees still needed to unlock it. */
  shortfall: number;
  /** Why it can't be used, in words a shopper understands. */
  reason: string | null;
}

export function couponDiscountFor(coupon: Coupon, eligibleSubtotal: number): number {
  const raw = coupon.type === 'flat' ? coupon.value : Math.floor((eligibleSubtotal * coupon.value) / 100);
  const capped = coupon.maxDiscount !== undefined ? Math.min(raw, coupon.maxDiscount) : raw;
  return Math.max(0, Math.min(capped, eligibleSubtotal));
}

export function evaluateCoupon(coupon: Coupon, lines: PricedLine[], now: Date): CouponEvaluation {
  const eligibleSubtotal = lines
    .filter((l) => !coupon.category || l.product.category === coupon.category)
    .reduce((n, l) => n + l.lineTotal, 0);
  const base = { coupon, eligibleSubtotal, discount: 0, shortfall: 0 };
  const categoryLabel = coupon.category ? CATEGORY_LABELS[coupon.category] : '';

  if (now.getTime() > coupon.expiresAt.getTime()) {
    return { ...base, status: 'expired', reason: `Expired on ${formatDate(coupon.expiresAt)}` };
  }
  if (coupon.category && eligibleSubtotal === 0) {
    return {
      ...base,
      status: 'locked',
      shortfall: coupon.minOrder,
      reason: `Add ${categoryLabel} prints worth ${formatINR(coupon.minOrder)} to unlock`,
    };
  }
  if (eligibleSubtotal < coupon.minOrder) {
    const shortfall = coupon.minOrder - eligibleSubtotal;
    return {
      ...base,
      status: 'locked',
      shortfall,
      reason: coupon.category
        ? `Add ${formatINR(shortfall)} more of ${categoryLabel} prints to unlock`
        : `Add ${formatINR(shortfall)} more to unlock`,
    };
  }
  return { ...base, status: 'available', discount: couponDiscountFor(coupon, eligibleSubtotal), reason: null };
}

export interface RankedCoupons {
  available: CouponEvaluation[];
  unavailable: CouponEvaluation[];
  best: CouponEvaluation | null;
}

/** Available coupons by savings (best first); locked ones by how close they are; expired last. */
export function rankCoupons(coupons: Coupon[], lines: PricedLine[], now: Date): RankedCoupons {
  const evaluations = coupons.map((c) => evaluateCoupon(c, lines, now));
  const available = evaluations
    .filter((e) => e.status === 'available')
    .sort((a, b) => b.discount - a.discount);
  const locked = evaluations.filter((e) => e.status === 'locked').sort((a, b) => a.shortfall - b.shortfall);
  const expired = evaluations.filter((e) => e.status === 'expired');
  const best = available.length > 0 && lines.length > 0 && available[0].discount > 0 ? available[0] : null;
  return { available, unavailable: [...locked, ...expired], best };
}

export type CodeCheck = { ok: true; coupon: Coupon } | { ok: false; error: string };

/** Validates a code typed by hand and explains exactly what is wrong. */
export function checkCouponCode(
  input: string,
  coupons: Coupon[],
  lines: PricedLine[],
  now: Date,
  appliedCode: string | null,
): CodeCheck {
  const code = input.trim().toUpperCase();
  if (!code) return { ok: false, error: 'Enter a coupon code to apply it.' };
  if (!/^[A-Z0-9]+$/.test(code)) {
    return { ok: false, error: 'Coupon codes only use letters and numbers. Remove any spaces or symbols.' };
  }
  const coupon = coupons.find((c) => c.code === code);
  if (!coupon) {
    return { ok: false, error: `We couldn't find a coupon called “${code}”. Check the spelling and try again.` };
  }
  if (lines.length === 0) return { ok: false, error: 'Your bag is empty. Add a print first, then apply a coupon.' };
  if (code === appliedCode) return { ok: false, error: `${code} is already applied to your bag.` };

  const evaluation = evaluateCoupon(coupon, lines, now);
  if (evaluation.status === 'expired') {
    return { ok: false, error: `${code} expired on ${formatDate(coupon.expiresAt)}. Try one of the coupons below.` };
  }
  if (evaluation.status === 'locked') {
    const scope = coupon.category ? ` of ${CATEGORY_LABELS[coupon.category]} prints` : '';
    return {
      ok: false,
      error: `${code} needs ${formatINR(coupon.minOrder)}${scope} in your bag. Add ${formatINR(evaluation.shortfall)} more to use it.`,
    };
  }
  return { ok: true, coupon };
}
