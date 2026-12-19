import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useBag, useStore } from '../store/hooks';
import { lineIdFor } from '../store/reducer';
import type { PricedLine } from '../lib/pricing';
import { FREE_DELIVERY_THRESHOLD } from '../lib/pricing';
import { formatINR, pluralise } from '../lib/format';
import { SIZE_DIMENSIONS } from '../data/products';
import { PosterArt } from '../components/PosterArt';
import { PriceSummary } from '../components/PriceSummary';
import { VariantSheet } from '../components/VariantSheet';
import { EmptyFrame, Price, QuantityStepper, useDocumentTitle } from '../components/Bits';
import { useToast } from '../components/Toast';
import { Icon } from '../components/Icon';

export function BagPage() {
  const { state, dispatch } = useStore();
  const { lines, totals, couponCode, couponEvaluation, ranked, isEmpty } = useBag();
  const toast = useToast();
  const [editing, setEditing] = useState<PricedLine | null>(null);
  useDocumentTitle(isEmpty ? 'Your bag is empty' : `Bag (${totals.itemCount})`);

  if (isEmpty) {
    return (
      <div className="container empty">
        <EmptyFrame />
        <h1 tabIndex={-1}>Your bag is empty</h1>
        <p>Your walls are waiting. Find something loud to hang on them.</p>
        <Link to="/" className="btn btn--primary">
          Browse prints <Icon name="arrowRight" size={18} />
        </Link>
        {state.wishlist.length > 0 && (
          <Link to="/wishlist" className="link-btn">
            Or pick from your wishlist ({state.wishlist.length})
          </Link>
        )}
      </div>
    );
  }

  const remove = (pl: PricedLine) => {
    const index = state.bag.findIndex((l) => l.lineId === pl.line.lineId);
    dispatch({ type: 'bag/remove', lineId: pl.line.lineId });
    toast({
      message: `Removed ${pl.product.name} (${pl.size.id}) from your bag.`,
      action: { label: 'Undo', onClick: () => dispatch({ type: 'bag/restore', line: pl.line, index }) },
      duration: 6000,
    });
  };

  const moveToWishlist = (pl: PricedLine) => {
    const index = state.bag.findIndex((l) => l.lineId === pl.line.lineId);
    const wasWished = state.wishlist.includes(pl.product.id);
    dispatch({ type: 'wishlist/moveFromBag', lineId: pl.line.lineId });
    toast({
      message: `Moved ${pl.product.name} to your wishlist.`,
      action: {
        label: 'Undo',
        onClick: () => {
          dispatch({ type: 'bag/restore', line: pl.line, index });
          if (!wasWished) dispatch({ type: 'wishlist/toggle', productId: pl.product.id });
        },
      },
      duration: 6000,
    });
  };

  const progress = Math.min(100, (totals.subtotal / FREE_DELIVERY_THRESHOLD) * 100);

  return (
    <div className="container bag">
      <div className="bag__head">
        <h1 className="page-title" tabIndex={-1}>
          Your bag
        </h1>
        <p className="bag__count">{pluralise(totals.itemCount, 'print')}</p>
      </div>

      <div className="bag__layout">
        <section aria-label="Items in your bag">
          <div className="meter">
            <p>
              <Icon name="truck" />
              {totals.amountToFreeDelivery > 0 ? (
                <span>
                  Add <strong>{formatINR(totals.amountToFreeDelivery)}</strong> more for free delivery
                </span>
              ) : (
                <span>
                  You've unlocked <strong>free delivery</strong>
                </span>
              )}
            </p>
            <div
              className="meter__bar"
              role="progressbar"
              aria-label="Progress towards free delivery"
              aria-valuemin={0}
              aria-valuemax={FREE_DELIVERY_THRESHOLD}
              aria-valuenow={Math.min(totals.subtotal, FREE_DELIVERY_THRESHOLD)}
            >
              <span style={{ width: `${progress}%` }} />
            </div>
          </div>

          <ul className="lines">
            {lines.map((pl) => (
              <li className="line" key={pl.line.lineId}>
                <div className="line__thumb">
                  <PosterArt category={pl.product.category} seed={pl.product.seed} colourway={pl.colourway} title={pl.product.name} />
                </div>
                <div className="line__info">
                  <p className="mono line__brand">{pl.product.brand}</p>
                  <h2 className="line__name">{pl.product.name}</h2>
                  <p className="line__variant">
                    {pl.size.id} · {SIZE_DIMENSIONS[pl.size.id]} · {pl.colourway.name}
                  </p>
                  <button
                    type="button"
                    className="link-btn line__change"
                    onClick={() => setEditing(pl)}
                    aria-label={`Change size or colourway of ${pl.product.name}`}
                  >
                    Change size or colour
                  </button>
                  <div className="line__price">
                    <Price price={pl.lineTotal} mrp={pl.lineMrp} />
                    {pl.line.qty > 1 && <p className="line__each">{formatINR(pl.unitPrice)} each</p>}
                  </div>
                  <div className="line__actions">
                    <QuantityStepper
                      qty={pl.line.qty}
                      label={pl.product.name}
                      onChange={(qty) => dispatch({ type: 'bag/setQty', lineId: pl.line.lineId, qty })}
                    />
                    <button type="button" className="link-btn" onClick={() => moveToWishlist(pl)}>
                      Move to wishlist
                    </button>
                    <button type="button" className="link-btn line__remove" onClick={() => remove(pl)}>
                      Remove
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <aside className="bag__side" aria-label="Order summary">
          <div className="panel">
            <h2 className="panel__title">
              <Icon name="tag" /> Coupons
            </h2>
            {couponCode && couponEvaluation?.status === 'available' && (
              <div className="applied">
                <div>
                  <p className="applied__code mono">{couponCode}</p>
                  <p className="applied__save">You save {formatINR(couponEvaluation.discount)}</p>
                </div>
                <button type="button" className="btn btn--sm" onClick={() => dispatch({ type: 'coupon/remove' })}>
                  Remove
                </button>
              </div>
            )}
            {couponCode && couponEvaluation && couponEvaluation.status !== 'available' && (
              <div className="notice notice--warn" role="status">
                <Icon name="alert" size={18} />
                <div>
                  <strong>{couponCode} isn't applied right now.</strong> {couponEvaluation.reason}.{' '}
                  <button type="button" className="link-btn" onClick={() => dispatch({ type: 'coupon/remove' })}>
                    Remove it
                  </button>
                </div>
              </div>
            )}
            <Link to="/bag/coupons" className="coupon-link">
              <span>
                <strong>{couponCode ? 'See all coupons' : 'Apply a coupon'}</strong>
                {!couponCode && ranked.best && (
                  <span className="coupon-link__hint">
                    {ranked.best.coupon.code} saves you {formatINR(ranked.best.discount)}
                  </span>
                )}
                {!couponCode && !ranked.best && <span className="coupon-link__hint">See what unlocks as your bag grows</span>}
              </span>
              <Icon name="arrowRight" />
            </Link>
          </div>

          <div className="panel">
            <h2 className="panel__title">Price details</h2>
            <PriceSummary totals={totals} couponCode={couponCode} />
            <Link to="/checkout" className="btn btn--primary btn--block bag__checkout">
              Checkout · {formatINR(totals.payable)}
            </Link>
          </div>
        </aside>
      </div>

      <div className="mobile-bar">
        <div>
          <p className="mobile-bar__amount">{formatINR(totals.payable)}</p>
          <p className="mobile-bar__label">{pluralise(totals.itemCount, 'item')} · incl. delivery</p>
        </div>
        <Link to="/checkout" className="btn btn--primary">
          Checkout
        </Link>
      </div>

      <VariantSheet
        product={editing?.product ?? null}
        mode="edit"
        initial={editing ? { sizeId: editing.size.id, colourwayId: editing.colourway.id } : undefined}
        onClose={() => setEditing(null)}
        onConfirm={(sizeId, colourwayId) => {
          if (!editing) return;
          const merging = state.bag.some(
            (l) => l.lineId === lineIdFor(editing.product.id, sizeId, colourwayId) && l.lineId !== editing.line.lineId,
          );
          dispatch({ type: 'bag/changeVariant', lineId: editing.line.lineId, sizeId, colourwayId });
          setEditing(null);
          toast({ message: merging ? 'That version was already in your bag, so we combined them.' : `Updated ${editing.product.name}.` });
        }}
      />
    </div>
  );
}
