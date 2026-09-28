'use client';

import { useEffect } from 'react';

// Register service worker manual di client. Guard SSR & fitur support
// biar gak throw pas dipanggil dari server. Pas SW baru activate,
// auto-reload sekali supaya user dapet versi app shell yang fresh.
export function RegisterServiceWorker() {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!('serviceWorker' in navigator)) return;

    // Listener dipasang sekali: kalau ada SW waiting/activate baru,
    // controllerchange fire → reload biar bundle baru kepake.
    // Kunjungan pertama belum ada controller, tapi clients.claim() di sw.js
    // tetap bikin controllerchange fire. Tanpa cek ini halaman ke-reload
    // sendiri pas pertama dibuka (isian form login bisa ilang).
    const hadController = Boolean(navigator.serviceWorker.controller);
    let reloaded = false;
    const onControllerChange = () => {
      if (!hadController || reloaded) return;
      reloaded = true;
      window.location.reload();
    };

    navigator.serviceWorker.addEventListener(
      'controllerchange',
      onControllerChange
    );

    navigator.serviceWorker
      .register('/sw.js', { scope: '/' })
      .catch((err) => {
        // Gak perlu throw ke UI — kalau gagal register (misal di dev
        // mode atau http insecure), app tetep jalan normal.
        console.warn('SW register gagal:', err);
      });

    return () => {
      navigator.serviceWorker.removeEventListener(
        'controllerchange',
        onControllerChange
      );
    };
  }, []);

  return null;
}
