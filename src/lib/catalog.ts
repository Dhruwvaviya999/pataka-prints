import type { Category, Product } from '../types';
import { baseSize, discountPercent } from '../data/products';

export type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'discount';
export type PriceBand = 'all' | 'under-600' | '600-900' | '900-plus';

export const SORT_LABELS: Record<SortKey, string> = {
  featured: 'Featured',
  'price-asc': 'Price: low to high',
  'price-desc': 'Price: high to low',
  discount: 'Biggest discount',
};

export const PRICE_BANDS: Record<PriceBand, { label: string; test: (price: number) => boolean }> = {
  all: { label: 'Any price', test: () => true },
  'under-600': { label: 'Under ₹600', test: (p) => p < 600 },
  '600-900': { label: '₹600 – ₹899', test: (p) => p >= 600 && p < 900 },
  '900-plus': { label: '₹900 and above', test: (p) => p >= 900 },
};

export interface CatalogQuery {
  q: string;
  category: Category | 'all';
  price: PriceBand;
  sort: SortKey;
}

/** Filters and sorts on the "from" price (the cheapest in-stock size, which is what cards show). */
export function filterAndSort(products: Product[], query: CatalogQuery): Product[] {
  const q = query.q.trim().toLowerCase();
  const result = products.filter((p) => {
    if (query.category !== 'all' && p.category !== query.category) return false;
    if (!PRICE_BANDS[query.price].test(baseSize(p).price)) return false;
    if (q && !`${p.name} ${p.brand} ${p.category}`.toLowerCase().includes(q)) return false;
    return true;
  });
  const price = (p: Product) => baseSize(p).price;
  const off = (p: Product) => discountPercent(baseSize(p).price, baseSize(p).mrp);
  switch (query.sort) {
    case 'price-asc':
      return result.sort((a, b) => price(a) - price(b));
    case 'price-desc':
      return result.sort((a, b) => price(b) - price(a));
    case 'discount':
      return result.sort((a, b) => off(b) - off(a));
    default:
      return result;
  }
}
