import type { Coupon } from '../types';

/** End of the day `days` from today. Keeps the mock coupons evergreen (one is always expired). */
function daysFromToday(days: number): Date {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(23, 59, 59, 999);
  return d;
}

export const COUPONS: Coupon[] = [
  {
    code: 'GOOFF15',
    title: '15% off, up to ₹300',
    description: 'Our house coupon. Works on every print in the shop.',
    type: 'percent',
    value: 15,
    maxDiscount: 300,
    minOrder: 999,
    expiresAt: daysFromToday(30),
    terms: [
      'Minimum order of ₹999, counted after product discounts.',
      'Maximum discount of ₹300 per order.',
      'Cannot be combined with other coupons.',
    ],
  },
  {
    code: 'FLAT200',
    title: 'Flat ₹200 off',
    description: 'A straight ₹200 off once your bag crosses ₹1,499.',
    type: 'flat',
    value: 200,
    minOrder: 1499,
    expiresAt: daysFromToday(14),
    terms: ['Minimum order of ₹1,499, counted after product discounts.', 'One use per order.'],
  },
  {
    code: 'BIGWALL500',
    title: 'Flat ₹500 off big walls',
    description: 'For gallery walls: ₹500 off orders of ₹3,999 or more.',
    type: 'flat',
    value: 500,
    minOrder: 3999,
    expiresAt: daysFromToday(21),
    terms: ['Minimum order of ₹3,999, counted after product discounts.', 'One use per order.'],
  },
  {
    code: 'OPTICAL20',
    title: '20% off Op Art, up to ₹400',
    description: 'Only for Op Art prints. Other prints in your bag do not count.',
    type: 'percent',
    value: 20,
    maxDiscount: 400,
    minOrder: 1200,
    category: 'op-art',
    expiresAt: daysFromToday(7),
    terms: [
      'Applies only to Op Art prints in your bag.',
      'Op Art prints must add up to ₹1,200 or more.',
      'Maximum discount of ₹400 per order.',
    ],
  },
  {
    code: 'HELLOWALL',
    title: '10% off, up to ₹150',
    description: 'A small hello for small walls. Low minimum.',
    type: 'percent',
    value: 10,
    maxDiscount: 150,
    minOrder: 499,
    expiresAt: daysFromToday(60),
    terms: ['Minimum order of ₹499.', 'Maximum discount of ₹150 per order.'],
  },
  {
    code: 'FESTIVE300',
    title: 'Flat ₹300 off',
    description: 'Our festive-season offer. It ended a few days ago.',
    type: 'flat',
    value: 300,
    minOrder: 1999,
    expiresAt: daysFromToday(-3),
    terms: ['Minimum order of ₹1,999.', 'Valid during the festive sale only.'],
  },
];
