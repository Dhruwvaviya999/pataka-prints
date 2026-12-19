export type Category = 'bauhaus' | 'swiss' | 'memphis' | 'op-art';
export type SizeId = 'A4' | 'A3' | 'A2';

export interface SizeVariant {
  id: SizeId;
  price: number;
  mrp: number;
  inStock: boolean;
}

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
  // rupees if flat, % if percent
  value: number;
  // cap for % coupons
  maxDiscount?: number;
  minOrder: number;
  expiresAt: Date;
  // if set, only this category counts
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
