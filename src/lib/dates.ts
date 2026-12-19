/** Adds working days, skipping Sundays (our courier partners rest on Sundays). */
export function addDeliveryDays(from: Date, days: number): Date {
  const d = new Date(from);
  let added = 0;
  while (added < days) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() !== 0) added++;
  }
  return d;
}

export const STANDARD_DELIVERY_DAYS = 3;

/** The delivery days a shopper can pick from: the earliest possible day and the next few after it. */
export function deliveryDayOptions(from: Date, count = 5): Date[] {
  const first = addDeliveryDays(from, STANDARD_DELIVERY_DAYS);
  const options = [first];
  while (options.length < count) options.push(addDeliveryDays(options[options.length - 1], 1));
  return options;
}

export function isSameDay(a: Date, b: Date): boolean {
  return a.toDateString() === b.toDateString();
}
