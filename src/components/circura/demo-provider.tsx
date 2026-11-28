import { createContext, useContext, useEffect, useReducer, useState, type Dispatch, type ReactNode } from 'react';
import { initialState, migrateStoredState, reducer, stateSchema, type Action, type DemoState } from '@/lib/circura/state';
const DemoContext = createContext<{ state: DemoState; dispatch: Dispatch<Action>; ready: boolean } | null>(null);
export function DemoProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const stored = localStorage.getItem('circura-demo-v1');
      if (stored) {
        const parsed = stateSchema.safeParse(JSON.parse(stored));
        if (parsed.success) dispatch({ type: 'hydrate', state: migrateStoredState(parsed.data) });
      }
    } catch { /* Keep the sample state when browser storage is unavailable. */ }
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) {
      try { localStorage.setItem('circura-demo-v1', JSON.stringify(state)); } catch { /* Session remains usable without persistence. */ }
    }
  }, [state, ready]);
  return <DemoContext.Provider value={{ state, dispatch, ready }}>{children}</DemoContext.Provider>;
}
export function useDemo() {
  const context = useContext(DemoContext);
  if (!context) throw new Error('CIRCURA demo provider is missing');
  return context;
}
