import { useState } from 'react';
import type { Product, SizeId } from '../types';
import { CATEGORY_LABELS, SIZE_DIMENSIONS, baseSize } from '../data/products';
import { formatINR } from '../lib/format';
import { PosterArt } from './PosterArt';
import { Price } from './Bits';
import { Sheet } from './Sheet';

interface VariantSheetProps {
  product: Product | null;
  mode: 'add' | 'edit';
  initial?: { sizeId: SizeId; colourwayId: string };
  onClose: () => void;
  onConfirm: (sizeId: SizeId, colourwayId: string) => void;
}

/** Pick a colourway and a size before adding to the bag (or change them from the bag). */
export function VariantSheet({ product, mode, initial, onClose, onConfirm }: VariantSheetProps) {
  return (
    <Sheet open={product !== null} onClose={onClose} title={mode === 'add' ? 'Choose your print' : 'Change size or colourway'}>
      {product && <VariantPicker product={product} mode={mode} initial={initial} onConfirm={onConfirm} />}
    </Sheet>
  );
}

function VariantPicker({ product, mode, initial, onConfirm }: Omit<VariantSheetProps, 'onClose' | 'product'> & { product: Product }) {
  const [colourwayId, setColourwayId] = useState(initial?.colourwayId ?? product.colourways[0].id);
  const [sizeId, setSizeId] = useState<SizeId>(initial?.sizeId ?? baseSize(product).id);
  const colourway = product.colourways.find((c) => c.id === colourwayId) ?? product.colourways[0];
  const size = product.sizes.find((s) => s.id === sizeId) ?? baseSize(product);
  const unchanged = mode === 'edit' && initial?.sizeId === sizeId && initial?.colourwayId === colourwayId;

  return (
    <form
      className="variant"
      onSubmit={(e) => {
        e.preventDefault();
        if (size.inStock) onConfirm(size.id, colourway.id);
      }}
    >
      <div className="variant__preview">
        <PosterArt
          category={product.category}
          seed={product.seed}
          colourway={colourway}
          title={product.name}
          label={`${product.name} in the ${colourway.name} colourway`}
        />
      </div>
      <div className="variant__info">
        <p className="mono">
          {product.brand} · {CATEGORY_LABELS[product.category]}
        </p>
        <h3 className="variant__name">{product.name}</h3>
        <p className="variant__desc">{product.description}</p>
        <Price price={size.price} mrp={size.mrp} />

        <fieldset className="variant__group">
          <legend>
            Colourway: <strong>{colourway.name}</strong>
          </legend>
          <div className="swatches">
            {product.colourways.map((c) => (
              <label key={c.id} className="swatch" title={c.name}>
                <input
                  type="radio"
                  name="colourway"
                  value={c.id}
                  checked={c.id === colourwayId}
                  onChange={() => setColourwayId(c.id)}
                  className="sr-only"
                />
                <span className="swatch__chip" aria-hidden="true">
                  {c.colors.slice(0, 4).map((col, i) => (
                    <span key={i} style={{ background: col }} />
                  ))}
                </span>
                <span className="swatch__name">{c.name}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="variant__group">
          <legend>Size</legend>
          <div className="sizes">
            {product.sizes.map((s) => (
              <label key={s.id} className={`size${s.inStock ? '' : ' size--out'}`}>
                <input
                  type="radio"
                  name="size"
                  value={s.id}
                  checked={s.id === sizeId}
                  disabled={!s.inStock}
                  onChange={() => setSizeId(s.id)}
                  className="sr-only"
                />
                <span className="size__id">{s.id}</span>
                <span className="size__dims">{SIZE_DIMENSIONS[s.id]}</span>
                <span className="size__price">{s.inStock ? formatINR(s.price) : 'Sold out'}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <button type="submit" className="btn btn--primary btn--block" disabled={!size.inStock || unchanged}>
          {mode === 'add' ? `Add to bag · ${formatINR(size.price)}` : unchanged ? 'No changes yet' : `Update bag · ${formatINR(size.price)} each`}
        </button>
        <p className="variant__note">Printed on 250 gsm matte paper. Ships flat in a rigid sleeve.</p>
      </div>
    </form>
  );
}
