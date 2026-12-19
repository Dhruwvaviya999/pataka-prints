import { createContext, useEffect, useReducer, type Dispatch, type ReactNode } from 'react';
import { reducer, type Action, type StoreState } from './reducer';
import { loadState, sanitise, saveState, STORAGE_KEY } from './persistence';

export const StoreContext = createContext<{ state: StoreState; dispatch: Dispatch<Action> } | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadState);

  useEffect(() => saveState(state), [state]);

  // keep tabs in sync
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY || !e.newValue) return;
      try {
        dispatch({ type: 'store/hydrate', state: sanitise(JSON.parse(e.newValue)) });
      } catch {
        /* ignore bad data */
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  return <StoreContext.Provider value={{ state, dispatch }}>{children}</StoreContext.Provider>;
}
