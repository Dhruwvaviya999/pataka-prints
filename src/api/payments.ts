import type { PaymentMethodId } from '../types';

// Mock payment gateway. Nothing is sent anywhere and no card data is stored.
// Test failures: UPI ID fail@upi, or a card ending in 0002 (e.g. 4000 0000 0000 0002).

export interface PaymentRequest {
  method: PaymentMethodId;
  amount: number;
  upiId?: string;
  cardLast4?: string;
}

export type PaymentResult = { ok: true; reference: string } | { ok: false; message: string };

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function processPayment(req: PaymentRequest): Promise<PaymentResult> {
  await wait(req.method === 'cod' ? 900 : 2200);
  if (req.method === 'upi' && req.upiId?.trim().toLowerCase() === 'fail@upi') {
    return { ok: false, message: 'Your bank declined the UPI request for fail@upi.' };
  }
  if (req.method === 'card' && req.cardLast4 === '0002') {
    return { ok: false, message: 'Your card issuer declined this payment.' };
  }
  return { ok: true, reference: `TXN${Date.now().toString(36).toUpperCase()}` };
}

export function createOrderId(date = new Date()): string {
  const ymd = date.toISOString().slice(2, 10).replace(/-/g, '');
  const random = Math.random().toString(36).slice(2, 7).toUpperCase().padEnd(5, '0');
  return `PTK-${ymd}-${random}`;
}
