import type { BagTotals } from '../lib/pricing';
import { DELIVERY_FEE } from '../lib/pricing';
import { formatINR, pluralise } from '../lib/format';

interface Props {
  totals: Pick<BagTotals, 'itemCount' | 'totalMrp' | 'productDiscount' | 'couponDiscount' | 'deliveryFee' | 'payable'>;
  couponCode?: string | null;
  payableLabel?: string;
}

/** The price breakdown. Every row is derived from the same totals object, so it always adds up. */
export function PriceSummary({ totals, couponCode, payableLabel = 'Amount payable' }: Props) {
  const savings = totals.productDiscount + totals.couponDiscount;
  return (
    <div className="summary">
      <dl className="summary__rows">
        <div>
          <dt>Total MRP ({pluralise(totals.itemCount, 'item')})</dt>
          <dd>{formatINR(totals.totalMrp)}</dd>
        </div>
        <div>
          <dt>Discount on MRP</dt>
          <dd className="summary__minus">{formatINR(-totals.productDiscount)}</dd>
        </div>
        <div>
          <dt>Coupon discount{couponCode && totals.couponDiscount > 0 ? ` (${couponCode})` : ''}</dt>
          <dd className={totals.couponDiscount > 0 ? 'summary__minus' : 'summary__muted'}>
            {totals.couponDiscount > 0 ? formatINR(-totals.couponDiscount) : formatINR(0)}
          </dd>
        </div>
        <div>
          <dt>Delivery fee</dt>
          <dd>
            {totals.deliveryFee === 0 ? (
              <>
                <s className="summary__muted">{formatINR(DELIVERY_FEE)}</s> <span className="summary__free">FREE</span>
              </>
            ) : (
              formatINR(totals.deliveryFee)
            )}
          </dd>
        </div>
        <div className="summary__total">
          <dt>{payableLabel}</dt>
          <dd>{formatINR(totals.payable)}</dd>
        </div>
      </dl>
      {savings > 0 && (
        <p className="summary__saving">
          You're saving <strong>{formatINR(savings)}</strong> on this order
        </p>
      )}
    </div>
  );
}
