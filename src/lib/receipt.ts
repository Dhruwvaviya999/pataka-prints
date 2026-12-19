import type { Order } from '../types';
import { formatDateTime, formatDay, formatINR } from './format';

/** A plain-text receipt: readable anywhere, easy to download or share. */
export function buildReceipt(order: Order): string {
  const row = (label: string, value: string) => `${label.padEnd(22)}${value}`;
  const isCod = order.payment.method === 'cod';
  return [
    'PATAKA · ORDER RECEIPT',
    '='.repeat(40),
    row('Order ID', order.id),
    row('Placed on', formatDateTime(order.placedAt)),
    row('Payment', order.payment.label),
    row('Arriving', `${formatDay(order.deliveryDate)}, ${order.deliveryWindow}`),
    '',
    'ITEMS',
    ...order.items.map((i) => `${i.qty} × ${i.name} (${i.sizeId}, ${i.colourway.name})`.padEnd(32) + formatINR(i.lineTotal)),
    '',
    row('Total MRP', formatINR(order.totals.totalMrp)),
    row('Discount on MRP', formatINR(-order.totals.productDiscount)),
    row(`Coupon${order.couponCode ? ` (${order.couponCode})` : ''}`, formatINR(-order.totals.couponDiscount)),
    row('Delivery fee', order.totals.deliveryFee ? formatINR(order.totals.deliveryFee) : 'FREE'),
    '-'.repeat(40),
    row(isCod ? 'To pay on delivery' : 'Amount paid', formatINR(order.totals.payable)),
    '',
    'Deliver to:',
    `${order.address.name}, ${order.address.line1}${order.address.line2 ? `, ${order.address.line2}` : ''}`,
    `${order.address.city}, ${order.address.state} ${order.address.pincode}`,
    '',
    'This is a demo store. No real payment was made.',
  ].join('\n');
}
