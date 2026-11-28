// Loads a taste-skill kit module from /public/assets as a plain file. Vite would otherwise try to
// transform the import; the head script in __root.tsx defines window.__kitImport outside Vite's reach.
declare global { interface Window { __kitImport?: (url: string) => Promise<unknown> } }

export function kitImport<T = Record<string, unknown>>(url: string): Promise<T> {
  return (window.__kitImport?.(url) ?? Promise.reject(new Error('kit loader missing'))) as Promise<T>;
}
