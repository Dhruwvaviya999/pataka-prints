// Shared domain types. Data, state and UI all speak in these terms.

export type Category = 'bauhaus' | 'swiss' | 'memphis' | 'op-art';
export type SizeId = 'A4' | 'A3' | 'A2';

export interface SizeVariant {
  id: SizeId;
  /** Selling price in whole rupees. */
  price: number;
  /** Maximum retail price in whole rupees (shown struck through). */
  mrp: number;
  inStock: boolean;
}

/** A colourway is a palette the poster is printed in: [background, accent 1, accent 2, accent 3, ink]. */
export interface Colourway {
  id: string;
  name: string;
  colors: [string, string, string, string, string];
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: Category;
  description: string;
  /** Seed for the generative artwork, so every print is unique but stable. */
  seed: number;
  colourways: Colourway[];
  sizes: SizeVariant[];
}

export interface BagLine {
  lineId: string;
  productId: string;
  sizeId: SizeId;
  colourwayId: string;
  qty: number;
}

export interface Coupon {
  code: string;
  title: string;
  description: string;
  type: 'flat' | 'percent';
  /** Rupees for flat coupons, percent for percentage coupons. */
  value: number;
  /** Upper limit on a percentage coupon's discount. */
  maxDiscount?: number;
  /** Minimum value of eligible items (after product discounts). */
  minOrder: number;
  expiresAt: Date;
  /** When set, only prints in this category count and get discounted. */
  category?: Category;
  terms: string[];
}

export interface Address {
  id: string;
  name: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  pincode: string;
  type: 'Home' | 'Work' | 'Other';
}

export type PaymentMethodId = 'upi' | 'card' | 'netbanking' | 'cod';

export interface OrderItem {
  productId: string;
  name: string;
  brand: string;
  category: Category;
  seed: number;
  sizeId: SizeId;
  colourway: Colourway;
  qty: number;
  unitPrice: number;
  lineTotal: number;
}

export interface Order {
  id: string;
  placedAt: string;
  items: OrderItem[];
  totals: {
    totalMrp: number;
    productDiscount: number;
    couponDiscount: number;
    deliveryFee: number;
    payable: number;
    itemCount: number;
  };
  couponCode: string | null;
  payment: { method: PaymentMethodId; label: string };
  address: Address;
  deliveryDate: string;
  deliveryWindow: string;
}
