import type { BagLine, Colourway, Product, SizeVariant } from '../types';

// The single source of truth for money. Every screen derives its numbers from these functions,
// so the bag, coupons, checkout and success screens can never disagree.

export const FREE_DELIVERY_THRESHOLD = 999; // free delivery only ABOVE ₹999: ₹999 itself pays the fee
/** The smallest subtotal that ships free (₹1,000), used for "Add ₹X more" and the progress bar. */
export const FREE_DELIVERY_FROM = FREE_DELIVERY_THRESHOLD + 1;
export const DELIVERY_FEE = 49;
export const COD_LIMIT = 5000; // cash on delivery only for orders under ₹5,000
export const MAX_QTY_PER_LINE = 5;

export interface PricedLine {
  line: BagLine;
  product: Product;
  size: SizeVariant;
  colourway: Colourway;
  unitPrice: number;
  unitMrp: number;
  lineTotal: number;
  lineMrp: number;
}

export interface BagTotals {
  itemCount: number;
  totalMrp: number;
  /** MRP minus selling price, across all items. */
  productDiscount: number;
  /** What the items cost after product discounts, before coupons and delivery. */
  subtotal: number;
  couponDiscount: number;
  deliveryFee: number;
  payable: number;
  totalSavings: number;
  amountToFreeDelivery: number;
}

/** Joins bag lines with catalogue data. Lines whose product, size or colourway no longer exist are dropped. */
export function priceLines(lines: BagLine[], findProduct: (id: string) => Product | undefined): PricedLine[] {
  const priced: PricedLine[] = [];
  for (const line of lines) {
    const product = findProduct(line.productId);
    const size = product?.sizes.find((s) => s.id === line.sizeId);
    const colourway = product?.colourways.find((c) => c.id === line.colourwayId);
    if (!product || !size || !colourway) continue;
    priced.push({
      line,
      product,
      size,
      colourway,
      unitPrice: size.price,
      unitMrp: size.mrp,
      lineTotal: size.price * line.qty,
      lineMrp: size.mrp * line.qty,
    });
  }
  return priced;
}

/**
 * Totals for a bag. Free delivery is judged on the subtotal after product discounts but
 * before the coupon, so applying a coupon can never make delivery suddenly cost money.
 */
export function computeTotals(lines: PricedLine[], couponDiscount = 0): BagTotals {
  const itemCount = lines.reduce((n, l) => n + l.line.qty, 0);
  const totalMrp = lines.reduce((n, l) => n + l.lineMrp, 0);
  const subtotal = lines.reduce((n, l) => n + l.lineTotal, 0);
  const productDiscount = totalMrp - subtotal;
  const coupon = Math.min(Math.max(couponDiscount, 0), subtotal);
  const isEmpty = itemCount === 0;
  const deliveryFee = isEmpty || subtotal > FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;

  return {
    itemCount,
    totalMrp,
    productDiscount,
    subtotal,
    couponDiscount: coupon,
    deliveryFee,
    payable: subtotal - coupon + deliveryFee,
    totalSavings: productDiscount + coupon,
    amountToFreeDelivery: isEmpty ? 0 : Math.max(0, FREE_DELIVERY_FROM - subtotal),
  };
}
