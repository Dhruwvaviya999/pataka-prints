import { useContext, useMemo } from 'react';
import { StoreContext } from './StoreProvider';
import { COUPONS } from '../data/coupons';
import { findProduct } from '../data/products';
import { computeTotals, priceLines } from '../lib/pricing';
import { evaluateCoupon, rankCoupons } from '../lib/coupons';

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside <StoreProvider>');
  return ctx;
}

/**
 * Everything a screen needs to show the bag and its money, derived from the raw state.
 * The bag, coupons, checkout and success screens all call this, so their numbers always agree.
 */
export function useBag() {
  const { state } = useStore();
  const { bag, couponCode } = state;

  return useMemo(() => {
    const now = new Date();
    const lines = priceLines(bag, findProduct);
    const coupon = COUPONS.find((c) => c.code === couponCode);
    const couponEvaluation = coupon ? evaluateCoupon(coupon, lines, now) : null;
    // An applied coupon only counts while its rules still hold (e.g. the shopper removed items).
    const couponDiscount = couponEvaluation?.status === 'available' ? couponEvaluation.discount : 0;
    const totals = computeTotals(lines, couponDiscount);
    const ranked = rankCoupons(COUPONS, lines, now);
    return { lines, totals, couponCode, couponEvaluation, ranked, isEmpty: lines.length === 0 };
  }, [bag, couponCode]);
}
