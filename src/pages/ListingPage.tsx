import { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import type { Category, Product, SizeId } from '../types';
import { useProducts } from '../api/catalog';
import { CATEGORY_LABELS, SIZE_DIMENSIONS } from '../data/products';
import { filterAndSort, PRICE_BANDS, SORT_LABELS, type CatalogQuery, type PriceBand, type SortKey } from '../lib/catalog';
import { pluralise } from '../lib/format';
import { useStore } from '../store/hooks';
import { ProductCard, ProductCardSkeleton } from '../components/ProductCard';
import { VariantSheet } from '../components/VariantSheet';
import { useToast } from '../components/Toast';
import { EmptyFrame, useDocumentTitle } from '../components/Bits';
import { Icon } from '../components/Icon';

const CATEGORIES: (Category | 'all')[] = ['all', 'bauhaus', 'swiss', 'memphis', 'op-art'];

export function ListingPage({ wishlistOnly = false }: { wishlistOnly?: boolean }) {
  useDocumentTitle(wishlistOnly ? 'Wishlist' : 'Prints that go off');
  const { state, dispatch } = useStore();
  const { status, products, retry } = useProducts();
  const toast = useToast();
  const navigate = useNavigate();
  const [adding, setAdding] = useState<Product | null>(null);

  // Filters live in the URL, so they survive a refresh and can be shared.
  const [params, setParams] = useSearchParams();
  const query: CatalogQuery = {
    q: params.get('q') ?? '',
    category: (params.get('category') as Category | null) ?? 'all',
    price: (params.get('price') as PriceBand | null) ?? 'all',
    sort: (params.get('sort') as SortKey | null) ?? 'featured',
  };
  const setQuery = (key: keyof CatalogQuery, value: string, defaultValue: string) => {
    const next = new URLSearchParams(params);
    if (value === defaultValue) next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  };
  const hasFilters = query.q !== '' || query.category !== 'all' || query.price !== 'all';

  const visible = useMemo(() => {
    const pool = wishlistOnly ? products.filter((p) => state.wishlist.includes(p.id)) : products;
    return filterAndSort(pool, query);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [products, wishlistOnly, state.wishlist, query.q, query.category, query.price, query.sort]);

  const addToBag = (product: Product, sizeId: SizeId, colourwayId: string) => {
    dispatch({ type: 'bag/add', productId: product.id, sizeId, colourwayId });
    setAdding(null);
    const colourway = product.colourways.find((c) => c.id === colourwayId);
    toast({
      message: `Added ${product.name} (${sizeId}, ${colourway?.name}) to your bag.`,
      action: { label: 'View bag', onClick: () => navigate('/bag') },
    });
  };

  const toggleWish = (product: Product) => {
    const wished = state.wishlist.includes(product.id);
    dispatch({ type: 'wishlist/toggle', productId: product.id });
    toast({ message: wished ? `Removed ${product.name} from your wishlist.` : `Saved ${product.name} to your wishlist.` });
  };

  return (
    <>
      {wishlistOnly ? (
        <section className="container listing-head">
          <h1 className="page-title" tabIndex={-1}>
            Wishlist
          </h1>
          <p className="listing-head__sub">Prints you've saved for later. They'll wait.</p>
        </section>
      ) : (
        <>
          <section className="hero">
            <div className="container">
              <p className="mono hero__kicker">16 original prints · 8 tiny studios · A4 to A2</p>
              <h1 className="hero__title" tabIndex={-1}>
                Prints that <span>go off.</span>
              </h1>
            </div>
          </section>
          <div className="marquee" aria-label="Free delivery on orders of ₹999 and above. Use GOOFF15 for 15% off.">
            <div className="marquee__track" aria-hidden="true">
              {[0, 1].map((k) => (
                <span key={k}>
                  Free delivery on ₹999+ ✺ 15% off with GOOFF15 ✺ 250 gsm matte paper ✺ Ships flat in 3 days ✺ Loud walls, happy
                  people ✺&nbsp;
                </span>
              ))}
            </div>
          </div>
        </>
      )}

      <div className="container">
        <div className="toolbar" role="search">
          <div className="toolbar__search">
            <label htmlFor="search" className="sr-only">
              Search prints
            </label>
            <Icon name="search" />
            <input
              id="search"
              className="input"
              type="search"
              placeholder="Search prints or studios"
              value={query.q}
              onChange={(e) => setQuery('q', e.target.value, '')}
            />
          </div>
          <div className="chips" role="group" aria-label="Filter by style">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                className="chip"
                aria-pressed={query.category === c}
                onClick={() => setQuery('category', c, 'all')}
              >
                {c === 'all' ? 'All styles' : CATEGORY_LABELS[c]}
              </button>
            ))}
          </div>
          <div className="toolbar__selects">
            <div className="field">
              <label htmlFor="price">Price</label>
              <select id="price" className="select" value={query.price} onChange={(e) => setQuery('price', e.target.value, 'all')}>
                {Object.entries(PRICE_BANDS).map(([key, band]) => (
                  <option key={key} value={key}>
                    {band.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="sort">Sort by</label>
              <select id="sort" className="select" value={query.sort} onChange={(e) => setQuery('sort', e.target.value, 'featured')}>
                {Object.entries(SORT_LABELS).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <p className="results-count" aria-live="polite">
          {status === 'success' ? pluralise(visible.length, 'print') : status === 'loading' ? 'Loading prints…' : ''}
          {status === 'success' && <span className="results-count__note"> · prices shown for A4</span>}
        </p>

        {status === 'loading' && (
          <div className="grid" aria-busy="true">
            {Array.from({ length: 8 }, (_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        )}

        {status === 'error' && (
          <div className="empty" role="alert">
            <h2>Couldn't load prints</h2>
            <p>The catalogue didn't respond. Check your connection and try again.</p>
            <button type="button" className="btn btn--primary" onClick={retry}>
              Try again
            </button>
          </div>
        )}

        {status === 'success' && visible.length === 0 && (
          <div className="empty">
            <EmptyFrame />
            {wishlistOnly && !hasFilters ? (
              <>
                <h2>Nothing saved yet</h2>
                <p>Tap the heart on any print to keep it here for later.</p>
                <Link to="/" className="btn btn--primary">
                  Browse prints
                </Link>
              </>
            ) : (
              <>
                <h2>No prints match</h2>
                <p>
                  Nothing fits {query.q ? <>“{query.q}”</> : 'those filters'}
                  {query.category !== 'all' && <> in {CATEGORY_LABELS[query.category]}</>}. Try a broader search.
                </p>
                <button type="button" className="btn btn--primary" onClick={() => setParams({}, { replace: true })}>
                  Clear all filters
                </button>
              </>
            )}
          </div>
        )}

        {status === 'success' && visible.length > 0 && (
          <ul className="grid">
            {visible.map((p) => (
              <li key={p.id}>
                <ProductCard
                  product={p}
                  wished={state.wishlist.includes(p.id)}
                  onToggleWish={() => toggleWish(p)}
                  onAdd={() => setAdding(p)}
                />
              </li>
            ))}
          </ul>
        )}

        <p className="listing-sizes">
          Sizes: A4 {SIZE_DIMENSIONS.A4} · A3 {SIZE_DIMENSIONS.A3} · A2 {SIZE_DIMENSIONS.A2}
        </p>
      </div>

      <VariantSheet
        product={adding}
        mode="add"
        onClose={() => setAdding(null)}
        onConfirm={(sizeId, colourwayId) => adding && addToBag(adding, sizeId, colourwayId)}
      />
    </>
  );
}
