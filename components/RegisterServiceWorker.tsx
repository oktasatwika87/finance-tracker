'use client';

import { useEffect } from 'react';
// Ikut dimuat di sini biar event pasang ketangkep dari halaman mana pun.
import '@/lib/use-install-prompt';

// Register service worker manual di client. Guard SSR & fitur support
// biar gak throw pas dipanggil dari server. Pas SW baru activate,
// auto-reload sekali supaya user dapet versi app shell yang fresh.
export function RegisterServiceWorker() {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!('serviceWorker' in navigator)) return;

    // Di dev nama chunk /_next/static gak selalu berubah tiap edit, jadi
    // SW (cache-first) bisa nyuapin JS lama, render client beda dari
    // server (hydration mismatch). SW cuma dipasang di production; di dev
    // SW & cache sisa sebelumnya dibersihin.
    if (process.env.NODE_ENV !== 'production') {
      navigator.serviceWorker
        .getRegistrations()
        .then((regs) => Promise.all(regs.map((r) => r.unregister())))
        .catch(() => {});
      if ('caches' in window) {
        caches
          .keys()
          .then((keys) =>
            Promise.all(
              keys
                .filter((k) => k.startsWith('finance-tracker-'))
                .map((k) => caches.delete(k))
            )
          )
          .catch(() => {});
      }
      return;
    }

    // Listener dipasang sekali: kalau ada SW waiting/activate baru,
    // controllerchange jalan, lalu reload biar bundle baru kepake.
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
        // Gak perlu throw ke UI, kalau gagal register (misal http
        // insecure), app tetep jalan normal.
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
