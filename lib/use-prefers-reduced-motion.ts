'use client';

import { useSyncExternalStore } from 'react';

// prefers-reduced-motion yang aman buat hydration: server & render pertama
// di client selalu false, baru setelah hydrate ngikut media query asli.
// (useReducedMotion bawaan motion bisa langsung true di client, jadi
// render pertamanya bisa beda dari server.)
const QUERY = '(prefers-reduced-motion: reduce)';

function subscribe(onChange: () => void): () => void {
  const mql = window.matchMedia(QUERY);
  mql.addEventListener('change', onChange);
  return () => mql.removeEventListener('change', onChange);
}

export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false
  );
}
