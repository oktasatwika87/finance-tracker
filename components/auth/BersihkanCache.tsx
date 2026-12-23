'use client';

import { useEffect } from 'react';

// Yang boleh tetap tersimpan: berkas tampilan dan halaman publik.
const PUBLIK = [
  '/_next/static/',
  '/icons/',
  '/apple-touch',
  '/manifest.webmanifest',
  '/offline',
  '/login',
  '/register',
];

// Service worker menyimpan halaman yang pernah dibuka biar bisa dilihat
// waktu offline. Halaman Masuk cuma kebuka kalau sesinya sudah gak ada
// (Keluar atau habis), jadi di sini halaman akun sebelumnya dibuang.
export function BersihkanCache() {
  useEffect(() => {
    // Waktu offline halaman ini bisa muncul dari cache walau sesinya masih ada.
    if (!('caches' in window) || !navigator.onLine) return;

    void (async () => {
      try {
        for (const nama of await caches.keys()) {
          if (!nama.startsWith('finance-tracker-')) continue;
          const cache = await caches.open(nama);
          const pribadi = (await cache.keys()).filter((req) => {
            const { pathname } = new URL(req.url);
            return !PUBLIK.some((p) => pathname.startsWith(p));
          });
          await Promise.all(pribadi.map((req) => cache.delete(req)));
        }
      } catch (err) {
        console.error('Gagal membersihkan cache halaman', err);
      }
    })();
  }, []);

  return null;
}
