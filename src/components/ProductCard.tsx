import { useState } from 'react';
import type { Product } from '../types';
import { baseSize, discountPercent, isSoldOut } from '../data/products';
import { PosterArt } from './PosterArt';
import { Price } from './Bits';
import { Icon } from './Icon';

interface Props {
  product: Product;
  wished: boolean;
  onToggleWish: () => void;
  onAdd: () => void;
}

export function ProductCard({ product, wished, onToggleWish, onAdd }: Props) {
  const size = baseSize(product);
  const off = discountPercent(size.price, size.mrp);
  const soldOut = isSoldOut(product);
  const [slide, setSlide] = useState(0);
  const colourway = product.colourways[0];

  return (
    <article className={`card${soldOut ? ' card--soldout' : ''}`}>
      <div className="card__media">
        {/* Swipe on touch screens, hover on desktop: the print, then the print in a room. */}
        <div
          className="card__track"
          onScroll={(e) => setSlide(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        >
          <div className="card__slide">
            <PosterArt
              category={product.category}
              seed={product.seed}
              colourway={colourway}
              title={product.name}
              label={`${product.name} poster, ${colourway.name} colourway`}
            />
          </div>
          <div className="card__slide" aria-hidden="true">
            <PosterArt category={product.category} seed={product.seed} colourway={colourway} title={product.name} view="room" />
          </div>
        </div>
        {off > 0 && !soldOut && (
          <span className="card__sticker" aria-hidden="true">
            −{off}%
          </span>
        )}
        {soldOut && <span className="card__soldout">Sold out</span>}
        <button
          type="button"
          className={`card__wish${wished ? ' is-on' : ''}`}
          aria-pressed={wished}
          aria-label={`Save ${product.name} to wishlist`}
          onClick={onToggleWish}
        >
          <Icon name="heart" size={20} filled={wished} />
        </button>
        <div className="card__dots" aria-hidden="true">
          <span className={slide === 0 ? 'is-on' : ''} />
          <span className={slide === 1 ? 'is-on' : ''} />
        </div>
      </div>
      <div className="card__body">
        <p className="card__brand mono">{product.brand}</p>
        <h3 className="card__name">{product.name}</h3>
        <div className="card__meta">
          <span className="card__swatches" aria-label={`${product.colourways.length} colourways`}>
            {product.colourways.map((c) => (
              <span key={c.id} style={{ background: c.colors[1], boxShadow: `inset 0 0 0 4px ${c.colors[0]}` }} />
            ))}
          </span>
          <span>A4 – A2</span>
        </div>
        <Price price={size.price} mrp={size.mrp} from />
        <button type="button" className="btn btn--primary btn--block card__add" onClick={onAdd} disabled={soldOut}>
          {soldOut ? 'Back soon' : 'Add to bag'}
        </button>
      </div>
    </article>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="card card--skeleton" aria-hidden="true">
      <div className="card__media skeleton" />
      <div className="card__body">
        <div className="skeleton" style={{ height: 12, width: '45%' }} />
        <div className="skeleton" style={{ height: 20, width: '80%' }} />
        <div className="skeleton" style={{ height: 18, width: '60%' }} />
        <div className="skeleton" style={{ height: 48, borderRadius: 999 }} />
      </div>
    </div>
  );
}
