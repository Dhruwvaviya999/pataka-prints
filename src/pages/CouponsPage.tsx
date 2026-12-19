import { useId, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useBag, useStore } from '../store/hooks';
import { COUPONS } from '../data/coupons';
import { checkCouponCode, evaluateCoupon, type CouponEvaluation } from '../lib/coupons';
import { formatDate, formatINR } from '../lib/format';
import { FieldError, useDocumentTitle } from '../components/Bits';
import { useToast } from '../components/Toast';
import { Icon } from '../components/Icon';

export function CouponsPage() {
  useDocumentTitle('Coupons');
  const { dispatch } = useStore();
  const { lines, totals, couponCode, ranked, isEmpty } = useBag();
  const toast = useToast();
  const navigate = useNavigate();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const apply = (couponCodeToApply: string, discount: number) => {
    dispatch({ type: 'coupon/apply', code: couponCodeToApply });
    toast({ message: `${couponCodeToApply} applied. You save ${formatINR(discount)}.` });
    navigate('/bag');
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = checkCouponCode(code, COUPONS, lines, new Date(), couponCode);
    if (!result.ok) {
      setError(result.error);
      inputRef.current?.focus();
      return;
    }
    apply(result.coupon.code, evaluateCoupon(result.coupon, lines, new Date()).discount);
  };

  return (
    <div className="container coupons">
      <Link to="/bag" className="back-link">
        <Icon name="arrowLeft" size={18} /> Back to bag
      </Link>
      <h1 className="page-title" tabIndex={-1}>
        Coupons
      </h1>
      <p className="coupons__sub">
        {isEmpty ? 'Your bag is empty. Coupons unlock as you add prints.' : `For your bag of ${formatINR(totals.subtotal)} (after product discounts). One coupon per order.`}
      </p>

      <form className="code-form" onSubmit={onSubmit} noValidate>
        <div className="field">
          <label htmlFor="coupon-code">Have a code?</label>
          <div className="code-form__row">
            <input
              ref={inputRef}
              id="coupon-code"
              className="input mono-input"
              value={code}
              onChange={(e) => {
                setCode(e.target.value.toUpperCase());
                setError(null);
              }}
              placeholder="e.g. GOOFF15"
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? 'coupon-error' : undefined}
            />
            <button type="submit" className="btn btn--primary">
              Apply
            </button>
          </div>
          <div role="alert">
            <FieldError id="coupon-error" message={error} />
          </div>
        </div>
      </form>

      <section aria-labelledby="available-title">
        <h2 id="available-title" className="coupons__heading">
          Available <span>{ranked.available.length}</span>
        </h2>
        {ranked.available.length === 0 ? (
          <p className="coupons__none">No coupons unlocked yet. Add a little more to your bag and they'll show up here.</p>
        ) : (
          <ul className="coupon-list">
            {ranked.available.map((ev) => (
              <CouponCard
                key={ev.coupon.code}
                evaluation={ev}
                best={ranked.best?.coupon.code === ev.coupon.code}
                applied={couponCode === ev.coupon.code}
                onApply={() => apply(ev.coupon.code, ev.discount)}
                onRemove={() => dispatch({ type: 'coupon/remove' })}
              />
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="unavailable-title">
        <h2 id="unavailable-title" className="coupons__heading">
          Unavailable <span>{ranked.unavailable.length}</span>
        </h2>
        <ul className="coupon-list">
          {ranked.unavailable.map((ev) => (
            <CouponCard key={ev.coupon.code} evaluation={ev} best={false} applied={couponCode === ev.coupon.code} />
          ))}
        </ul>
      </section>
    </div>
  );
}

interface CouponCardProps {
  evaluation: CouponEvaluation;
  best: boolean;
  applied: boolean;
  onApply?: () => void;
  onRemove?: () => void;
}

function CouponCard({ evaluation, best, applied, onApply, onRemove }: CouponCardProps) {
  const { coupon, status, discount, reason } = evaluation;
  const [termsOpen, setTermsOpen] = useState(false);
  const toast = useToast();
  const termsId = useId();
  const available = status === 'available';

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(coupon.code);
      toast({ message: `Copied ${coupon.code} to your clipboard.` });
    } catch {
      toast({ message: `Couldn't copy automatically. The code is ${coupon.code}.` });
    }
  };

  return (
    <li className={`coupon${available ? '' : ' coupon--off'}${best ? ' coupon--best' : ''}`}>
      {best && <p className="coupon__badge">Best offer</p>}
      <div className="coupon__top">
        <span className="coupon__code">{coupon.code}</span>
        <button type="button" className="link-btn" onClick={copy} aria-label={`Copy code ${coupon.code}`}>
          <Icon name="copy" size={16} /> Copy
        </button>
      </div>
      <h3 className="coupon__title">{coupon.title}</h3>
      <p className="coupon__desc">{coupon.description}</p>
      {available ? (
        <p className="coupon__save">
          <Icon name="check" size={18} /> Saves {formatINR(discount)} on this bag
        </p>
      ) : (
        <p className="coupon__reason">
          <Icon name={status === 'expired' ? 'alert' : 'lock'} size={16} /> {reason}
        </p>
      )}
      <p className="coupon__meta">
        Min. order {formatINR(coupon.minOrder)} ·{' '}
        {status === 'expired' ? `Ended ${formatDate(coupon.expiresAt)}` : `Valid till ${formatDate(coupon.expiresAt)}`}
      </p>
      <div className="coupon__actions">
        <button type="button" className="link-btn" aria-expanded={termsOpen} aria-controls={termsId} onClick={() => setTermsOpen((o) => !o)}>
          {termsOpen ? 'Hide terms' : 'View terms'}
          <span className={`chev${termsOpen ? ' chev--up' : ''}`}>
            <Icon name="chevronDown" size={16} />
          </span>
        </button>
        {available &&
          (applied ? (
            <button type="button" className="btn btn--sm" onClick={onRemove}>
              Applied · Remove
            </button>
          ) : (
            <button type="button" className="btn btn--primary btn--sm" onClick={onApply} aria-label={`Apply ${coupon.code}`}>
              Apply
            </button>
          ))}
      </div>
      <ul id={termsId} className="coupon__terms" hidden={!termsOpen}>
        {coupon.terms.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </li>
  );
}
