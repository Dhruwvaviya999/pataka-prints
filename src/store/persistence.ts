import { findProduct } from '../data/products';
import { MAX_QTY_PER_LINE } from '../lib/pricing';
import { initialState, type StoreState } from './reducer';

export const STORAGE_KEY = 'pataka:store:v1';

/** Reads saved state, dropping anything that no longer matches the catalogue. Never throws. */
export function loadState(): StoreState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialState;
    return sanitise(JSON.parse(raw));
  } catch {
    return initialState;
  }
}

export function sanitise(saved: Partial<StoreState>): StoreState {
  const state = { ...initialState, ...saved };
  return {
    ...state,
    bag: (Array.isArray(state.bag) ? state.bag : []).filter((l) => {
      const product = findProduct(l.productId);
      return (
        product &&
        product.sizes.some((s) => s.id === l.sizeId) &&
        product.colourways.some((c) => c.id === l.colourwayId) &&
        Number.isInteger(l.qty) &&
        l.qty >= 1 &&
        l.qty <= MAX_QTY_PER_LINE
      );
    }),
    wishlist: (Array.isArray(state.wishlist) ? state.wishlist : []).filter((id) => findProduct(id)),
    addresses: Array.isArray(state.addresses) && state.addresses.length > 0 ? state.addresses : initialState.addresses,
    orders: Array.isArray(state.orders) ? state.orders : [],
  };
}

export function saveState(state: StoreState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage full or blocked (private mode): the app keeps working, it just won't remember.
  }
}
