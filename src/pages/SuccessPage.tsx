import type { CSSProperties } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useStore } from '../store/hooks';
import { buildReceipt } from '../lib/receipt';
import { formatDateTime, formatDay, formatINR } from '../lib/format';
import { PosterArt } from '../components/PosterArt';
import { PriceSummary } from '../components/PriceSummary';
import { useDocumentTitle } from '../components/Bits';
import { useToast } from '../components/Toast';
import { Icon } from '../components/Icon';

const BITS = ['#D8FF3D', '#FF3EA5', '#1F2BFF', '#141414', '#FF9A00', '#2EB7CB'];

export function SuccessPage() {
  const { orderId } = useParams();
  const { state, dispatch } = useStore();
  const navigate = useNavigate();
  const toast = useToast();
  const order = state.orders.find((o) => o.id === orderId);
  useDocumentTitle(order ? 'Order placed' : 'Order not found');

  if (!order) {
    return (
      <div className="container empty">
        <h1 tabIndex={-1}>We can't find that order</h1>
        <p>Orders are saved in the browser they were placed in. This one isn't here.</p>
        <Link to="/" className="btn btn--primary">
          Continue shopping
        </Link>
      </div>
    );
  }

  const isCod = order.payment.method === 'cod';
  const receipt = buildReceipt(order);

  const continueShopping = () => {
    dispatch({ type: 'bag/clear' });
    navigate('/');
  };

  const download = () => {
    const url = URL.createObjectURL(new Blob([receipt], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `pataka-receipt-${order.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: `Pataka order ${order.id}`, text: receipt });
      } catch {
        /* the shopper closed the share sheet */
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(receipt);
      toast({ message: 'Receipt copied to your clipboard.' });
    } catch {
      toast({ message: "Sharing isn't available here. Try downloading the receipt instead." });
    }
  };

  return (
    <div className="container success">
      <div className="success__hero">
        <div className="burst" aria-hidden="true">
          {BITS.concat(BITS).map((color, i) => (
            <span
              key={i}
              className={`burst__bit burst__bit--${i % 3}`}
              style={{ '--a': `${i * 30}deg`, '--d': `${90 + (i % 3) * 22}px`, background: color } as CSSProperties}
            />
          ))}
          <svg className="burst__badge" viewBox="0 0 24 24" width="112" height="112">
            <circle cx="12" cy="12" r="11" />
            <path d="M7 12.5l3.2 3.2L17 9" />
          </svg>
        </div>
        <p className="mono success__kicker">Order confirmed</p>
        <h1 className="success__title" tabIndex={-1}>
          Your walls are about to get loud.
        </h1>
        <p className="success__lede">
          Thanks, {order.address.name.split(' ')[0]}. The studios are getting your prints ready
          {isCod ? '. Pay when they arrive.' : '.'}
        </p>
      </div>

      <dl className="facts">
        <div>
          <dt>Order ID</dt>
          <dd className="facts__mono">{order.id}</dd>
        </div>
        <div>
          <dt>{isCod ? 'To pay on delivery' : 'Amount paid'}</dt>
          <dd className="facts__big">{formatINR(order.totals.payable)}</dd>
        </div>
        <div>
          <dt>Payment method</dt>
          <dd>{order.payment.label}</dd>
        </div>
        <div>
          <dt>Placed on</dt>
          <dd>{formatDateTime(order.placedAt)}</dd>
        </div>
        <div>
          <dt>Estimated delivery</dt>
          <dd>
            {formatDay(order.deliveryDate)}, {order.deliveryWindow}
          </dd>
        </div>
        <div>
          <dt>Delivering to</dt>
          <dd>
            {order.address.name}, {order.address.city} {order.address.pincode}
          </dd>
        </div>
      </dl>

      <section className="panel success__items" aria-labelledby="items-title">
        <h2 id="items-title" className="panel__title">
          {order.totals.itemCount === 1 ? '1 print' : `${order.totals.itemCount} prints`} on the way
        </h2>
        <ul className="co-items">
          {order.items.map((item) => (
            <li key={`${item.productId}-${item.sizeId}-${item.colourway.id}`}>
              <PosterArt category={item.category} seed={item.seed} colourway={item.colourway} title={item.name} />
              <div>
                <p className="co-items__name">{item.name}</p>
                <p className="co-items__meta">
                  {item.sizeId} · {item.colourway.name} · Qty {item.qty}
                </p>
              </div>
              <p className="co-items__price">{formatINR(item.lineTotal)}</p>
            </li>
          ))}
        </ul>
        <PriceSummary totals={order.totals} couponCode={order.couponCode} payableLabel={isCod ? 'To pay on delivery' : 'Amount paid'} />
      </section>

      <div className="success__actions">
        <button type="button" className="btn btn--primary" onClick={continueShopping}>
          Continue shopping <Icon name="arrowRight" size={18} />
        </button>
        <button type="button" className="btn" onClick={download}>
          <Icon name="download" size={18} /> Download receipt
        </button>
        <button type="button" className="btn" onClick={share}>
          <Icon name="share" size={18} /> Share
        </button>
      </div>
    </div>
  );
}
