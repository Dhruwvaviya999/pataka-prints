import { useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { Order } from '../types';
import { useBag, useStore } from '../store/hooks';
import { processPayment, createOrderId } from '../api/payments';
import { DELIVERY_WINDOWS } from '../data/checkout';
import { deliveryDayOptions } from '../lib/dates';
import { digitsOnly } from '../lib/payment';
import { COD_LIMIT } from '../lib/pricing';
import { formatINR, pluralise } from '../lib/format';
import { PosterArt } from '../components/PosterArt';
import { PriceSummary } from '../components/PriceSummary';
import { Sheet } from '../components/Sheet';
import { EmptyFrame, useDocumentTitle } from '../components/Bits';
import { Icon } from '../components/Icon';
import { AddressCard, AddressSheet } from './checkout/AddressSheet';
import { initialPaymentForm, paymentLabel, paymentReadiness, PaymentSection, type PaymentForm } from './checkout/PaymentSection';

export function CheckoutPage() {
  useDocumentTitle('Checkout');
  const { state, dispatch } = useStore();
  const { lines, totals, couponCode, couponEvaluation, isEmpty } = useBag();
  const navigate = useNavigate();

  const address = state.addresses.find((a) => a.id === state.selectedAddressId) ?? state.addresses[0];
  const [addressOpen, setAddressOpen] = useState(false);

  const days = useMemo(() => deliveryDayOptions(new Date()), []);
  const [dayIndex, setDayIndex] = useState(0);
  const [windowIndex, setWindowIndex] = useState(0);

  // Remember the last used method, unless it no longer applies (COD on a big order).
  const [form, setForm] = useState<PaymentForm>(() => {
    const last = state.lastPaymentMethod;
    return initialPaymentForm(last === 'cod' && totals.payable >= COD_LIMIT ? 'upi' : (last ?? 'upi'));
  });
  const { ready, hint } = paymentReadiness(form, totals.payable);

  const [status, setStatus] = useState<'idle' | 'processing' | 'failed'>('idle');
  const [failure, setFailure] = useState('');
  const [summaryOpen, setSummaryOpen] = useState(false);
  const inFlight = useRef(false); // blocks double taps even before React re-renders the disabled button

  const couponApplied = couponEvaluation?.status === 'available';

  if (isEmpty) {
    return (
      <div className="container empty">
        <EmptyFrame />
        <h1 tabIndex={-1}>Nothing to check out</h1>
        <p>Your bag is empty, so there's nothing to pay for yet.</p>
        <Link to="/" className="btn btn--primary">
          Browse prints
        </Link>
      </div>
    );
  }

  const pay = async () => {
    if (inFlight.current || !ready) return;
    inFlight.current = true;
    setStatus('processing');

    const result = await processPayment({
      method: form.method,
      amount: totals.payable,
      upiId: form.method === 'upi' && form.upiChoice === 'id' ? form.upiId : undefined,
      cardLast4: form.method === 'card' && form.cardChoice === 'new' ? digitsOnly(form.cardNumber).slice(-4) : undefined,
    });

    if (!result.ok) {
      inFlight.current = false;
      setFailure(result.message);
      setStatus('failed');
      return;
    }

    const placedAt = new Date();
    const order: Order = {
      id: createOrderId(placedAt),
      placedAt: placedAt.toISOString(),
      items: lines.map((l) => ({
        productId: l.product.id,
        name: l.product.name,
        brand: l.product.brand,
        category: l.product.category,
        seed: l.product.seed,
        sizeId: l.size.id,
        colourway: l.colourway,
        qty: l.line.qty,
        unitPrice: l.unitPrice,
        lineTotal: l.lineTotal,
      })),
      totals: {
        totalMrp: totals.totalMrp,
        productDiscount: totals.productDiscount,
        couponDiscount: totals.couponDiscount,
        deliveryFee: totals.deliveryFee,
        payable: totals.payable,
        itemCount: totals.itemCount,
      },
      couponCode: couponApplied ? couponCode : null,
      payment: { method: form.method, label: paymentLabel(form) },
      address,
      deliveryDate: days[dayIndex].toISOString(),
      deliveryWindow: DELIVERY_WINDOWS[windowIndex],
    };
    dispatch({ type: 'order/place', order });
    navigate(`/order/${order.id}`, { replace: true });
  };

  const processing = status === 'processing';
  const payText = form.method === 'cod' ? `Place order · ${formatINR(totals.payable)}` : `Pay ${formatINR(totals.payable)}`;

  return (
    <div className="container checkout">
      <Link to="/bag" className="back-link">
        <Icon name="arrowLeft" size={18} /> Back to bag
      </Link>
      <h1 className="checkout__title" tabIndex={-1}>
        Checkout
      </h1>

      <form
        className="checkout__layout"
        onSubmit={(e) => {
          e.preventDefault();
          pay();
        }}
        noValidate
      >
        <fieldset className="checkout__main" disabled={processing}>
          <legend className="sr-only">Delivery and payment details</legend>

          <section className="co-section" aria-labelledby="addr-title">
            <div className="co-section__head">
              <h2 id="addr-title">
                <span className="co-step">1</span> Delivery address
              </h2>
              <button type="button" className="link-btn" onClick={() => setAddressOpen(true)}>
                Change or add
              </button>
            </div>
            <AddressCard address={address} />
          </section>

          <section className="co-section" aria-labelledby="slot-title">
            <div className="co-section__head">
              <h2 id="slot-title">
                <span className="co-step">2</span> Delivery slot
              </h2>
            </div>
            <fieldset className="slot-group">
              <legend className="field__label">Day</legend>
              <div className="days">
                {days.map((d, i) => (
                  <label key={d.toISOString()} className="day">
                    <input type="radio" name="day" checked={dayIndex === i} onChange={() => setDayIndex(i)} />
                    <span className="day__dow">{i === 0 ? 'Earliest' : d.toLocaleDateString('en-IN', { weekday: 'short' })}</span>
                    <span className="day__date">{d.getDate()}</span>
                    <span className="day__mon">{d.toLocaleDateString('en-IN', { month: 'short' })}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset className="slot-group">
              <legend className="field__label">Time</legend>
              <div className="windows">
                {DELIVERY_WINDOWS.map((w, i) => (
                  <label key={w} className="chip-radio">
                    <input type="radio" name="window" checked={windowIndex === i} onChange={() => setWindowIndex(i)} />
                    {w}
                  </label>
                ))}
              </div>
            </fieldset>
          </section>

          <section className="co-section" aria-labelledby="pay-title">
            <div className="co-section__head">
              <h2 id="pay-title">
                <span className="co-step">3</span> Payment
              </h2>
            </div>
            <PaymentSection form={form} payable={totals.payable} onChange={(patch) => setForm((f) => ({ ...f, ...patch }))} />
          </section>
        </fieldset>

        <aside className={`co-summary${summaryOpen ? ' is-open' : ''}`} aria-label="Order summary">
          <button
            type="button"
            className="co-summary__toggle"
            aria-expanded={summaryOpen}
            aria-controls="co-summary-body"
            onClick={() => setSummaryOpen((o) => !o)}
          >
            <span>
              {summaryOpen ? 'Hide' : 'View'} order summary · {pluralise(totals.itemCount, 'item')}
            </span>
            <span className={`chev${summaryOpen ? '' : ' chev--up'}`}>
              <Icon name="chevronDown" size={18} />
            </span>
          </button>
          <div className="co-summary__body" id="co-summary-body">
            <h2 className="co-summary__title">Order summary</h2>
            <ul className="co-items">
              {lines.map((l) => (
                <li key={l.line.lineId}>
                  <PosterArt category={l.product.category} seed={l.product.seed} colourway={l.colourway} title={l.product.name} />
                  <div>
                    <p className="co-items__name">{l.product.name}</p>
                    <p className="co-items__meta">
                      {l.size.id} · {l.colourway.name} · Qty {l.line.qty}
                    </p>
                  </div>
                  <p className="co-items__price">{formatINR(l.lineTotal)}</p>
                </li>
              ))}
            </ul>
            <PriceSummary totals={totals} couponCode={couponApplied ? couponCode : null} />
            {couponCode && !couponApplied && couponEvaluation && (
              <p className="notice notice--warn">
                <Icon name="alert" size={18} /> {couponCode} isn't applied: {couponEvaluation.reason?.toLowerCase()}.
              </p>
            )}
          </div>
          <div className="co-summary__pay">
            <div className="co-summary__amount">
              <span>To pay</span>
              <strong>{formatINR(totals.payable)}</strong>
            </div>
            <button type="submit" className="btn btn--calm btn--block pay-btn" disabled={!ready || processing} aria-describedby="pay-hint">
              {processing ? (
                <>
                  <span className="spinner" aria-hidden="true" /> Processing…
                </>
              ) : (
                <>
                  <Icon name="lock" size={18} /> {payText}
                </>
              )}
            </button>
            <p id="pay-hint" className="pay-hint" aria-live="polite">
              {!ready ? hint : 'Payments here are simulated. No money moves.'}
            </p>
          </div>
        </aside>
      </form>

      {processing && (
        <div className="processing" role="alert" aria-live="assertive">
          <div className="processing__card">
            <span className="spinner spinner--lg" aria-hidden="true" />
            <p className="processing__title">Processing your payment of {formatINR(totals.payable)}</p>
            <p>Please don't close this tab or press back.</p>
          </div>
        </div>
      )}

      <Sheet open={status === 'failed'} onClose={() => setStatus('idle')} title="Payment failed" narrow>
        <div className="failed">
          <p className="notice notice--error">
            <Icon name="alert" size={18} /> {failure}
          </p>
          <p>No money has been taken from your account. You can try again, or pay another way.</p>
          <div className="address-list__actions">
            <button type="button" className="btn" onClick={() => setStatus('idle')}>
              Change payment method
            </button>
            <button
              type="button"
              className="btn btn--calm"
              onClick={() => {
                setStatus('idle');
                pay();
              }}
            >
              Retry · {formatINR(totals.payable)}
            </button>
          </div>
        </div>
      </Sheet>

      <AddressSheet open={addressOpen} onClose={() => setAddressOpen(false)} />
    </div>
  );
}
