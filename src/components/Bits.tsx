import { useEffect } from 'react';
import { formatINR } from '../lib/format';
import { discountPercent } from '../data/products';
import { MAX_QTY_PER_LINE } from '../lib/pricing';
import { Icon } from './Icon';

/** Price, MRP struck through and discount %. Screen readers hear "₹599, MRP ₹999, 40% off". */
export function Price({ price, mrp, from = false }: { price: number; mrp: number; from?: boolean }) {
  const off = discountPercent(price, mrp);
  return (
    <p className="price">
      {from && <span className="price__from">from</span>}
      <strong>{formatINR(price)}</strong>
      {off > 0 && (
        <>
          <span className="sr-only">, MRP</span>
          <s>{formatINR(mrp)}</s>
          <span className="price__off">{off}% off</span>
        </>
      )}
    </p>
  );
}

export function QuantityStepper({ qty, onChange, label }: { qty: number; onChange: (qty: number) => void; label: string }) {
  return (
    <div className="stepper" role="group" aria-label={`Quantity of ${label}`}>
      <button type="button" aria-label="Decrease quantity" disabled={qty <= 1} onClick={() => onChange(qty - 1)}>
        <Icon name="minus" size={18} />
      </button>
      <output aria-live="polite" aria-label={`Quantity ${qty}`}>
        {qty}
      </output>
      <button
        type="button"
        aria-label="Increase quantity"
        disabled={qty >= MAX_QTY_PER_LINE}
        title={qty >= MAX_QTY_PER_LINE ? `Max ${MAX_QTY_PER_LINE} per print` : undefined}
        onClick={() => onChange(qty + 1)}
      >
        <Icon name="plus" size={18} />
      </button>
    </div>
  );
}

export function FieldError({ id, message }: { id: string; message?: string | null }) {
  if (!message) return null;
  return (
    <p className="field__error" id={id}>
      <Icon name="alert" size={16} />
      {message}
    </p>
  );
}

export function useDocumentTitle(title: string) {
  useEffect(() => {
    document.title = `${title} · Pataka`;
  }, [title]);
}

/** An empty frame hanging on a nail: used for the empty bag and empty wishlist. */
export function EmptyFrame() {
  return (
    <svg width="150" height="170" viewBox="0 0 150 170" aria-hidden="true">
      <circle cx="75" cy="8" r="5" fill="#141414" />
      <path d="M75 8L30 46M75 8l45 38" stroke="#141414" strokeWidth="2" />
      <rect x="22" y="44" width="106" height="120" fill="#141414" transform="rotate(-4 75 104)" />
      <rect x="32" y="54" width="86" height="100" fill="#F3F1EA" transform="rotate(-4 75 104)" />
      <path d="M58 96q8-8 16 0t16 0" stroke="#65635C" strokeWidth="2.5" fill="none" strokeLinecap="round" transform="rotate(-4 75 104)" />
      <circle cx="62" cy="84" r="3" fill="#65635C" />
      <circle cx="88" cy="82" r="3" fill="#65635C" />
    </svg>
  );
}
