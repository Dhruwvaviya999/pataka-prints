// Pure validation and formatting for the mocked payment forms. No card data ever leaves the page.

export type CardBrand = 'visa' | 'mastercard' | 'rupay';

export const CARD_BRAND_LABELS: Record<CardBrand, string> = {
  visa: 'Visa',
  mastercard: 'Mastercard',
  rupay: 'RuPay',
};

export const digitsOnly = (value: string) => value.replace(/\D/g, '');

export function detectCardBrand(value: string): CardBrand | null {
  const d = digitsOnly(value);
  if (d.startsWith('4')) return 'visa';
  if (/^5[1-5]/.test(d)) return 'mastercard';
  if (d.length >= 4) {
    const first4 = Number(d.slice(0, 4));
    if (first4 >= 2221 && first4 <= 2720) return 'mastercard';
  }
  if (/^(508|353|356|60|65|81|82)/.test(d)) return 'rupay';
  return null;
}

/** "4111111111111111" → "4111 1111 1111 1111" */
export function formatCardNumber(value: string): string {
  return digitsOnly(value)
    .slice(0, 16)
    .replace(/(\d{4})(?=\d)/g, '$1 ');
}

/** "0829" → "08/29"; a leading 2–9 becomes "02"–"09". */
export function formatExpiry(value: string): string {
  let d = digitsOnly(value).slice(0, 4);
  if (d.length === 1 && Number(d) > 1) d = `0${d}`;
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
}

export function luhnValid(value: string): boolean {
  const d = digitsOnly(value);
  if (!d) return false;
  let sum = 0;
  for (let i = 0; i < d.length; i++) {
    let n = Number(d[d.length - 1 - i]);
    if (i % 2 === 1) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
  }
  return sum % 10 === 0;
}

export function validateCardNumber(value: string): string | null {
  const d = digitsOnly(value);
  if (!d) return 'Enter your card number.';
  if (d.length < 16) return 'Card numbers are 16 digits long.';
  if (!detectCardBrand(d)) return 'We accept Visa, Mastercard and RuPay cards.';
  if (!luhnValid(d)) return "This card number doesn't look right. Check it for typos.";
  return null;
}

export function validateExpiry(value: string, now = new Date()): string | null {
  if (!value) return 'Enter the expiry date.';
  if (!/^\d{2}\/\d{2}$/.test(value)) return 'Enter the expiry as MM/YY.';
  const month = Number(value.slice(0, 2));
  const year = 2000 + Number(value.slice(3));
  if (month < 1 || month > 12) return 'The month should be between 01 and 12.';
  const endOfExpiryMonth = new Date(year, month, 0, 23, 59, 59);
  if (endOfExpiryMonth < now) return 'This card has expired.';
  if (year > now.getFullYear() + 20) return 'Check the expiry year.';
  return null;
}

export function validateCvv(value: string): string | null {
  if (!value) return 'Enter the CVV.';
  if (!/^\d{3}$/.test(value)) return 'The CVV is the 3 digits on the back of your card.';
  return null;
}

export function validateCardName(value: string): string | null {
  const v = value.trim();
  if (!v) return 'Enter the name on your card.';
  if (v.length < 2 || !/^[a-zA-Z][a-zA-Z .'-]*$/.test(v)) return 'Use the name exactly as printed on the card.';
  return null;
}

export const UPI_ID_PATTERN = /^[a-zA-Z0-9][a-zA-Z0-9._-]{1,255}@[a-zA-Z][a-zA-Z0-9]{1,63}$/;

export function validateUpiId(value: string): string | null {
  const v = value.trim();
  if (!v) return 'Enter your UPI ID.';
  if (!v.includes('@')) return 'A UPI ID looks like name@bank. It is missing the “@”.';
  if (!UPI_ID_PATTERN.test(v)) return "That doesn't look like a valid UPI ID. Try the format name@okhdfc.";
  return null;
}
