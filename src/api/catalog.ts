import { useCallback, useEffect, useState } from 'react';
import { PRODUCTS } from '../data/products';
import type { Product } from '../types';

// Mock catalogue API. The data is bundled JSON-like TypeScript, but we still fetch it
// asynchronously with a delay so the loading and error states are real, not pretend.

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
let cache: Product[] | null = null;

export async function fetchProducts(): Promise<Product[]> {
  if (cache) return cache;
  await wait(900);
  // Visit /?mockError to see the error state.
  if (new URLSearchParams(window.location.search).has('mockError')) {
    throw new Error('The catalogue server did not respond.');
  }
  cache = PRODUCTS;
  return cache;
}

type ProductsState =
  | { status: 'loading'; products: [] }
  | { status: 'error'; products: []; error: string }
  | { status: 'success'; products: Product[] };

export function useProducts() {
  const [state, setState] = useState<ProductsState>(() =>
    cache ? { status: 'success', products: cache } : { status: 'loading', products: [] },
  );
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetchProducts()
      .then((products) => !cancelled && setState({ status: 'success', products }))
      .catch((e: Error) => !cancelled && setState({ status: 'error', products: [], error: e.message }));
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const retry = useCallback(() => {
    setState({ status: 'loading', products: [] });
    setAttempt((n) => n + 1);
  }, []);

  return { ...state, retry };
}
