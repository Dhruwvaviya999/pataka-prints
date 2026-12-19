const inr = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });

/** Indian rupee format everywhere: ₹1,299 · ₹12,499 · ₹1,00,000. Negative values get a real minus sign. */
export function formatINR(amount: number): string {
  const sign = amount < 0 ? '−' : '';
  return `${sign}₹${inr.format(Math.abs(Math.round(amount)))}`;
}

/** 16 Dec 2026 */
export function formatDate(d: Date | string): string {
  return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

/** Wed, 23 Dec */
export function formatDay(d: Date | string): string {
  return new Date(d).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
}

/** 19 Dec 2026, 4:32 pm */
export function formatDateTime(d: Date | string): string {
  return new Date(d).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

export function pluralise(count: number, one: string, many = `${one}s`): string {
  return `${count} ${count === 1 ? one : many}`;
}
