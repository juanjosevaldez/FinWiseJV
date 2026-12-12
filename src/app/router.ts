import { useEffect, useState } from 'react';

/** Tiny hash router: #/path. Keeps the app a static SPA with no server rewrites needed. */
export function currentPath(): string {
  const h = window.location.hash.replace(/^#/, '');
  return h.startsWith('/') ? h : '/home';
}
export function useRoute(): string {
  const [path, setPath] = useState(currentPath);
  useEffect(() => {
    const on = () => {
      setPath(currentPath());
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return path;
}
export function navigate(path: string): void {
  window.location.hash = path;
}
export const href = (path: string) => `#${path}`;
