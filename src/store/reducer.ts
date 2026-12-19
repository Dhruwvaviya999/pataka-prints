import type { Address, BagLine, Order, PaymentMethodId, SizeId } from '../types';
import { MAX_QTY_PER_LINE } from '../lib/pricing';
import { SEED_ADDRESSES } from '../data/checkout';

// All persistent app state lives here. It is plain data, so it can be saved to localStorage
// as-is. Anything that can be calculated (prices, totals, coupon savings) is NOT stored:
// it is derived in selectors, which is what keeps every screen in sync.

export interface StoreState {
  bag: BagLine[];
  couponCode: string | null;
  wishlist: string[];
  addresses: Address[];
  selectedAddressId: string;
  lastPaymentMethod: PaymentMethodId | null;
  orders: Order[];
}

export const initialState: StoreState = {
  bag: [],
  couponCode: null,
  wishlist: [],
  addresses: SEED_ADDRESSES,
  selectedAddressId: SEED_ADDRESSES[0].id,
  lastPaymentMethod: null,
  orders: [],
};

export type Action =
  | { type: 'bag/add'; productId: string; sizeId: SizeId; colourwayId: string; qty?: number }
  | { type: 'bag/setQty'; lineId: string; qty: number }
  | { type: 'bag/remove'; lineId: string }
  | { type: 'bag/restore'; line: BagLine; index: number }
  | { type: 'bag/changeVariant'; lineId: string; sizeId: SizeId; colourwayId: string }
  | { type: 'bag/clear' }
  | { type: 'coupon/apply'; code: string }
  | { type: 'coupon/remove' }
  | { type: 'wishlist/toggle'; productId: string }
  | { type: 'wishlist/moveFromBag'; lineId: string }
  | { type: 'address/add'; address: Address }
  | { type: 'address/select'; id: string }
  | { type: 'order/place'; order: Order }
  | { type: 'store/hydrate'; state: StoreState };

/** One line per product + size + colourway. Adding the same variant again bumps its quantity. */
export const lineIdFor = (productId: string, sizeId: SizeId, colourwayId: string) =>
  `${productId}:${sizeId}:${colourwayId}`;

const clampQty = (qty: number) => Math.min(MAX_QTY_PER_LINE, Math.max(1, Math.floor(qty)));

export function reducer(state: StoreState, action: Action): StoreState {
  switch (action.type) {
    case 'bag/add': {
      const lineId = lineIdFor(action.productId, action.sizeId, action.colourwayId);
      const qty = action.qty ?? 1;
      const existing = state.bag.find((l) => l.lineId === lineId);
      const bag = existing
        ? state.bag.map((l) => (l.lineId === lineId ? { ...l, qty: clampQty(l.qty + qty) } : l))
        : [...state.bag, { lineId, productId: action.productId, sizeId: action.sizeId, colourwayId: action.colourwayId, qty: clampQty(qty) }];
      return { ...state, bag };
    }
    case 'bag/setQty':
      return {
        ...state,
        bag: state.bag.map((l) => (l.lineId === action.lineId ? { ...l, qty: clampQty(action.qty) } : l)),
      };
    case 'bag/remove':
      return { ...state, bag: state.bag.filter((l) => l.lineId !== action.lineId) };
    case 'bag/restore': {
      // Undo: put the line back where it was (or merge if the shopper re-added it meanwhile).
      const existing = state.bag.find((l) => l.lineId === action.line.lineId);
      if (existing) {
        return {
          ...state,
          bag: state.bag.map((l) => (l === existing ? { ...l, qty: clampQty(l.qty + action.line.qty) } : l)),
        };
      }
      const bag = [...state.bag];
      bag.splice(Math.min(action.index, bag.length), 0, action.line);
      return { ...state, bag };
    }
    case 'bag/changeVariant': {
      const line = state.bag.find((l) => l.lineId === action.lineId);
      if (!line) return state;
      const newId = lineIdFor(line.productId, action.sizeId, action.colourwayId);
      if (newId === line.lineId) return state;
      const target = state.bag.find((l) => l.lineId === newId);
      if (target) {
        // The new variant is already in the bag: merge the two lines.
        return {
          ...state,
          bag: state.bag
            .filter((l) => l.lineId !== line.lineId)
            .map((l) => (l.lineId === newId ? { ...l, qty: clampQty(l.qty + line.qty) } : l)),
        };
      }
      return {
        ...state,
        bag: state.bag.map((l) =>
          l.lineId === line.lineId ? { ...l, lineId: newId, sizeId: action.sizeId, colourwayId: action.colourwayId } : l,
        ),
      };
    }
    case 'bag/clear':
      return { ...state, bag: [], couponCode: null };
    case 'coupon/apply':
      return { ...state, couponCode: action.code };
    case 'coupon/remove':
      return { ...state, couponCode: null };
    case 'wishlist/toggle':
      return {
        ...state,
        wishlist: state.wishlist.includes(action.productId)
          ? state.wishlist.filter((id) => id !== action.productId)
          : [...state.wishlist, action.productId],
      };
    case 'wishlist/moveFromBag': {
      const line = state.bag.find((l) => l.lineId === action.lineId);
      if (!line) return state;
      return {
        ...state,
        bag: state.bag.filter((l) => l.lineId !== action.lineId),
        wishlist: state.wishlist.includes(line.productId) ? state.wishlist : [...state.wishlist, line.productId],
      };
    }
    case 'address/add':
      return { ...state, addresses: [...state.addresses, action.address], selectedAddressId: action.address.id };
    case 'address/select':
      return { ...state, selectedAddressId: action.id };
    case 'order/place':
      return {
        ...state,
        orders: [action.order, ...state.orders].slice(0, 10),
        bag: [],
        couponCode: null,
        lastPaymentMethod: action.order.payment.method,
      };
    case 'store/hydrate':
      return action.state;
  }
}
