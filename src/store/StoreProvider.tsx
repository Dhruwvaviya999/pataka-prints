import { createContext, useEffect, useReducer, type Dispatch, type ReactNode } from 'react';
import { reducer, type Action, type StoreState } from './reducer';
import { loadState, sanitise, saveState, STORAGE_KEY } from './persistence';

export const StoreContext = createContext<{ state: StoreState; dispatch: Dispatch<Action> } | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadState);

  // Persist every change, so the bag survives a refresh or a browser restart.
  useEffect(() => saveState(state), [state]);

  // Keep several open tabs in sync: a bag change in one tab shows up in the others.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY || !e.newValue) return;
      try {
        dispatch({ type: 'store/hydrate', state: sanitise(JSON.parse(e.newValue)) });
      } catch {
        /* ignore malformed data from other tabs */
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  return <StoreContext.Provider value={{ state, dispatch }}>{children}</StoreContext.Provider>;
}
