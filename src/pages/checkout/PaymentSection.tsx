import { useState } from 'react';
import type { PaymentMethodId } from '../../types';
import { ALL_BANKS, POPULAR_BANKS, SAVED_CARDS, UPI_APPS } from '../../data/checkout';
import {
  CARD_BRAND_LABELS,
  detectCardBrand,
  digitsOnly,
  formatCardNumber,
  formatExpiry,
  validateCardName,
  validateCardNumber,
  validateCvv,
  validateExpiry,
  validateUpiId,
} from '../../lib/payment';
import { COD_LIMIT } from '../../lib/pricing';
import { formatINR } from '../../lib/format';
import { FieldError } from '../../components/Bits';

export type UpiChoice = (typeof UPI_APPS)[number]['id'] | 'id';

export interface PaymentForm {
  method: PaymentMethodId;
  upiChoice: UpiChoice;
  upiId: string;
  cardChoice: string; // a saved card id, or "new"
  savedCvv: string;
  cardNumber: string;
  cardExpiry: string;
  cardCvv: string;
  cardName: string;
  bank: string;
}

export const initialPaymentForm = (method: PaymentMethodId): PaymentForm => ({
  method,
  upiChoice: 'gpay',
  upiId: '',
  cardChoice: SAVED_CARDS[0].id,
  savedCvv: '',
  cardNumber: '',
  cardExpiry: '',
  cardCvv: '',
  cardName: '',
  bank: '',
});

/** Is the chosen method ready to pay? If not, `hint` tells the shopper what's missing. */
export function paymentReadiness(f: PaymentForm, payable: number): { ready: boolean; hint: string } {
  const ok = { ready: true, hint: '' };
  switch (f.method) {
    case 'upi':
      return f.upiChoice === 'id' && validateUpiId(f.upiId) ? { ready: false, hint: 'Enter a valid UPI ID to continue.' } : ok;
    case 'card':
      if (f.cardChoice !== 'new') {
        return validateCvv(f.savedCvv) ? { ready: false, hint: 'Enter the CVV of your saved card to continue.' } : ok;
      }
      return validateCardNumber(f.cardNumber) || validateExpiry(f.cardExpiry) || validateCvv(f.cardCvv) || validateCardName(f.cardName)
        ? { ready: false, hint: 'Complete your card details to continue.' }
        : ok;
    case 'netbanking':
      return f.bank ? ok : { ready: false, hint: 'Choose your bank to continue.' };
    case 'cod':
      return payable < COD_LIMIT ? ok : { ready: false, hint: `Cash on delivery is only for orders under ${formatINR(COD_LIMIT)}.` };
  }
}

/** A short, masked description of how the shopper paid, for the success screen and receipt. */
export function paymentLabel(f: PaymentForm): string {
  switch (f.method) {
    case 'upi':
      return f.upiChoice === 'id' ? `UPI · ${f.upiId.trim()}` : `UPI · ${UPI_APPS.find((a) => a.id === f.upiChoice)?.name}`;
    case 'card': {
      if (f.cardChoice !== 'new') {
        const saved = SAVED_CARDS.find((c) => c.id === f.cardChoice)!;
        return `${CARD_BRAND_LABELS[saved.brand]} card •••• ${saved.last4}`;
      }
      const brand = detectCardBrand(f.cardNumber);
      return `${brand ? CARD_BRAND_LABELS[brand] : 'Card'} •••• ${digitsOnly(f.cardNumber).slice(-4)}`;
    }
    case 'netbanking':
      return `Net banking · ${ALL_BANKS.find((b) => b.code === f.bank)?.name}`;
    case 'cod':
      return 'Cash on delivery';
  }
}

interface Props {
  form: PaymentForm;
  onChange: (patch: Partial<PaymentForm>) => void;
  payable: number;
}

export function PaymentSection({ form, onChange, payable }: Props) {
  const codAllowed = payable < COD_LIMIT;
  const methods: { id: PaymentMethodId; label: string; sub: string; disabled?: boolean }[] = [
    { id: 'upi', label: 'UPI', sub: 'Google Pay, PhonePe, Paytm' },
    { id: 'card', label: 'Card', sub: 'Visa, Mastercard, RuPay' },
    { id: 'netbanking', label: 'Net banking', sub: 'All major banks' },
    {
      id: 'cod',
      label: 'Cash on delivery',
      sub: codAllowed ? 'Pay at your door' : `Only for orders under ${formatINR(COD_LIMIT)}`,
      disabled: !codAllowed,
    },
  ];

  return (
    <>
      <fieldset className="methods">
        <legend className="sr-only">Payment method</legend>
        {methods.map((m) => (
          <label key={m.id} className={`method${m.disabled ? ' method--off' : ''}`}>
            <input
              type="radio"
              name="method"
              value={m.id}
              checked={form.method === m.id}
              disabled={m.disabled}
              onChange={() => onChange({ method: m.id })}
            />
            <span className="method__label">{m.label}</span>
            <span className="method__sub">{m.sub}</span>
          </label>
        ))}
      </fieldset>

      <div className="method-panel">
        {form.method === 'upi' && <UpiPanel form={form} onChange={onChange} />}
        {form.method === 'card' && <CardPanel form={form} onChange={onChange} />}
        {form.method === 'netbanking' && <NetBankingPanel form={form} onChange={onChange} />}
        {form.method === 'cod' && (
          <p className="method-panel__note">
            Pay <strong>{formatINR(payable)}</strong> in cash or by UPI when your prints arrive. Please keep the exact amount handy.
          </p>
        )}
      </div>
    </>
  );
}

type PanelProps = { form: PaymentForm; onChange: (patch: Partial<PaymentForm>) => void };

/** Errors appear once a field has been left (blurred), not while the shopper is still typing. */
function useTouched() {
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  return { touched, touch: (name: string) => setTouched((t) => ({ ...t, [name]: true })) };
}

function UpiPanel({ form, onChange }: PanelProps) {
  const { touched, touch } = useTouched();
  const upiError = touched.upi ? validateUpiId(form.upiId) : null;
  const appName = UPI_APPS.find((a) => a.id === form.upiChoice)?.name;

  return (
    <>
      <fieldset className="tiles-group">
        <legend className="field__label">Pay with</legend>
        <div className="tiles">
          {UPI_APPS.map((app) => (
            <label key={app.id} className="tile">
              <input type="radio" name="upi" value={app.id} checked={form.upiChoice === app.id} onChange={() => onChange({ upiChoice: app.id })} />
              <span className={`tile__logo tile__logo--${app.id}`} aria-hidden="true">
                {app.name[0]}
              </span>
              {app.name}
            </label>
          ))}
          <label className="tile">
            <input type="radio" name="upi" value="id" checked={form.upiChoice === 'id'} onChange={() => onChange({ upiChoice: 'id' })} />
            <span className="tile__logo" aria-hidden="true">@</span>
            UPI ID
          </label>
        </div>
      </fieldset>
      {form.upiChoice === 'id' ? (
        <div className="field">
          <label htmlFor="upi-id">Your UPI ID</label>
          <input
            id="upi-id"
            className="input"
            value={form.upiId}
            onChange={(e) => onChange({ upiId: e.target.value.trim() })}
            onBlur={() => touch('upi')}
            placeholder="yourname@okhdfc"
            inputMode="email"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            aria-invalid={upiError ? true : undefined}
            aria-describedby="upi-hint upi-error"
          />
          <p className="field__hint" id="upi-hint">
            Demo tip: <code>fail@upi</code> shows what a failed payment looks like.
          </p>
          <FieldError id="upi-error" message={upiError} />
        </div>
      ) : (
        <p className="method-panel__note">We'll send a payment request to {appName}. Approve it in the app to finish.</p>
      )}
    </>
  );
}

function CardPanel({ form, onChange }: PanelProps) {
  const { touched, touch } = useTouched();
  const brand = detectCardBrand(form.cardNumber);
  const err = {
    savedCvv: touched.savedCvv ? validateCvv(form.savedCvv) : null,
    number: touched.number ? validateCardNumber(form.cardNumber) : null,
    expiry: touched.expiry ? validateExpiry(form.cardExpiry) : null,
    cvv: touched.cvv ? validateCvv(form.cardCvv) : null,
    name: touched.name ? validateCardName(form.cardName) : null,
  };

  return (
    <>
      <fieldset className="tiles-group">
        <legend className="field__label">Saved cards</legend>
        <div className="cards-list">
          {SAVED_CARDS.map((c) => (
            <label key={c.id} className="tile tile--wide">
              <input type="radio" name="card" value={c.id} checked={form.cardChoice === c.id} onChange={() => onChange({ cardChoice: c.id, savedCvv: '' })} />
              <span className={`brand-badge brand-badge--${c.brand}`}>{CARD_BRAND_LABELS[c.brand]}</span>
              <span className="tile__main">
                <span className="mono-num">•••• {c.last4}</span>
                <span className="tile__sub">Expires {c.expiry}</span>
              </span>
            </label>
          ))}
          <label className="tile tile--wide">
            <input type="radio" name="card" value="new" checked={form.cardChoice === 'new'} onChange={() => onChange({ cardChoice: 'new' })} />
            <span className="tile__main">Use a new card</span>
          </label>
        </div>
      </fieldset>

      {form.cardChoice !== 'new' ? (
        <div className="field field--short">
          <label htmlFor="saved-cvv">CVV for •••• {SAVED_CARDS.find((c) => c.id === form.cardChoice)?.last4}</label>
          <input
            id="saved-cvv"
            className="input"
            value={form.savedCvv}
            onChange={(e) => onChange({ savedCvv: digitsOnly(e.target.value).slice(0, 3) })}
            onBlur={() => touch('savedCvv')}
            inputMode="numeric"
            autoComplete="off"
            placeholder="123"
            maxLength={3}
            aria-invalid={err.savedCvv ? true : undefined}
            aria-describedby="saved-cvv-error"
          />
          <FieldError id="saved-cvv-error" message={err.savedCvv} />
        </div>
      ) : (
        <div className="card-form">
          <p className="notice notice--info">
            Demo store: use <code>4111 1111 1111 1111</code> with any future expiry. Cards ending in 0002 are declined. Please don't
            enter a real card.
          </p>
          <div className="field">
            <label htmlFor="card-number">Card number</label>
            <div className="input-with-badge">
              <input
                id="card-number"
                className="input mono-num"
                value={form.cardNumber}
                onChange={(e) => onChange({ cardNumber: formatCardNumber(e.target.value) })}
                onBlur={() => touch('number')}
                inputMode="numeric"
                autoComplete="off"
                placeholder="1234 5678 9012 3456"
                maxLength={19}
                aria-invalid={err.number ? true : undefined}
                aria-describedby="card-brand card-number-error"
              />
              <span id="card-brand" className={`brand-badge${brand ? ` brand-badge--${brand}` : ' brand-badge--none'}`} aria-live="polite">
                {brand ? CARD_BRAND_LABELS[brand] : 'Card'}
              </span>
            </div>
            <FieldError id="card-number-error" message={err.number} />
          </div>
          <div className="card-form__row">
            <div className="field">
              <label htmlFor="card-expiry">Expiry (MM/YY)</label>
              <input
                id="card-expiry"
                className="input mono-num"
                value={form.cardExpiry}
                onChange={(e) => onChange({ cardExpiry: formatExpiry(e.target.value) })}
                onBlur={() => touch('expiry')}
                inputMode="numeric"
                autoComplete="off"
                placeholder="MM/YY"
                maxLength={5}
                aria-invalid={err.expiry ? true : undefined}
                aria-describedby="card-expiry-error"
              />
              <FieldError id="card-expiry-error" message={err.expiry} />
            </div>
            <div className="field">
              <label htmlFor="card-cvv">CVV</label>
              <input
                id="card-cvv"
                className="input mono-num"
                value={form.cardCvv}
                onChange={(e) => onChange({ cardCvv: digitsOnly(e.target.value).slice(0, 3) })}
                onBlur={() => touch('cvv')}
                inputMode="numeric"
                autoComplete="off"
                placeholder="123"
                maxLength={3}
                aria-invalid={err.cvv ? true : undefined}
                aria-describedby="card-cvv-error"
              />
              <FieldError id="card-cvv-error" message={err.cvv} />
            </div>
          </div>
          <div className="field">
            <label htmlFor="card-name">Name on card</label>
            <input
              id="card-name"
              className="input"
              value={form.cardName}
              onChange={(e) => onChange({ cardName: e.target.value })}
              onBlur={() => touch('name')}
              autoComplete="off"
              placeholder="As printed on the card"
              aria-invalid={err.name ? true : undefined}
              aria-describedby="card-name-error"
            />
            <FieldError id="card-name-error" message={err.name} />
          </div>
        </div>
      )}
    </>
  );
}

function NetBankingPanel({ form, onChange }: PanelProps) {
  return (
    <>
      <fieldset className="tiles-group">
        <legend className="field__label">Popular banks</legend>
        <div className="tiles tiles--banks">
          {POPULAR_BANKS.map((b) => (
            <label key={b.code} className="tile">
              <input type="radio" name="bank" value={b.code} checked={form.bank === b.code} onChange={() => onChange({ bank: b.code })} />
              <span className="tile__logo" aria-hidden="true">
                {b.code.slice(0, 2)}
              </span>
              {b.name.replace(/ Bank$/, '').replace('State Bank of India', 'SBI').replace('Kotak Mahindra', 'Kotak')}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="field">
        <label htmlFor="all-banks">Or choose from all banks</label>
        <select id="all-banks" className="select" value={form.bank} onChange={(e) => onChange({ bank: e.target.value })}>
          <option value="">Select your bank</option>
          {ALL_BANKS.map((b) => (
            <option key={b.code} value={b.code}>
              {b.name}
            </option>
          ))}
        </select>
      </div>
      {form.bank && (
        <p className="method-panel__note">You'll be taken to {ALL_BANKS.find((b) => b.code === form.bank)?.name}'s secure page to log in (simulated).</p>
      )}
    </>
  );
}
