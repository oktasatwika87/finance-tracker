'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { bacaPlatform } from './platform.ts';

// Belum masuk tipe bawaan TypeScript karena cuma ada di browser Chromium.
type InstallEvent = Event & {
  prompt: () => Promise<unknown>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
};

export type StatusPasang =
  | 'belum-tahu'
  | 'layar-utama'
  | 'komputer'
  | 'petunjuk-ios'
  | 'terpasang';

const STANDALONE = '(display-mode: standalone)';

// Browser ngirim event baru setelah pengguna batal. Kalau lewat dari ini
// gak ada, tombolnya disembunyiin karena event lama gak bisa dipakai lagi.
const TUNGGU_EVENT_BARU = 1500;

let tersimpan: InstallEvent | null = null;
let terpakai: InstallEvent | null = null;
let baruTerpasang = false;

const pendengar = new Set<() => void>();
const pendengarTerpasang = new Set<() => void>();

function kabari() {
  pendengar.forEach((fn) => fn());
}

// Dipasang begitu file ini dimuat, bukan di effect. Event-nya cuma datang
// sekali dan bisa muncul waktu pengguna masih di halaman Masuk.
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    tersimpan = e as InstallEvent;
    baruTerpasang = false;
    kabari();
  });

  window.addEventListener('appinstalled', () => {
    tersimpan = null;
    baruTerpasang = true;
    kabari();
    pendengarTerpasang.forEach((fn) => fn());
  });
}

function subscribe(fn: () => void): () => void {
  const mql = window.matchMedia(STANDALONE);
  pendengar.add(fn);
  mql.addEventListener('change', fn);
  return () => {
    pendengar.delete(fn);
    mql.removeEventListener('change', fn);
  };
}

function bacaStatus(): StatusPasang {
  const standalone =
    window.matchMedia(STANDALONE).matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
  if (standalone || baruTerpasang) return 'terpasang';

  const platform = bacaPlatform(navigator.userAgent, navigator.maxTouchPoints);
  // iPhone gak punya event pasang, jadi cukup dikasih petunjuk.
  if (platform === 'ios') return 'petunjuk-ios';
  if (!tersimpan) return 'belum-tahu';
  return platform === 'android' ? 'layar-utama' : 'komputer';
}

async function pasang(): Promise<void> {
  const e = tersimpan;
  // Satu event cuma boleh dipakai sekali.
  if (!e || e === terpakai) return;
  terpakai = e;

  let diterima = false;
  try {
    await e.prompt();
    diterima = (await e.userChoice).outcome === 'accepted';
  } catch (err) {
    console.warn('Dialog pasang gagal dibuka:', err);
  }

  const lepas = () => {
    if (tersimpan !== e) return;
    tersimpan = null;
    kabari();
  };
  if (diterima) lepas();
  else window.setTimeout(lepas, TUNGGU_EVENT_BARU);
}

export function useInstallPrompt(): {
  status: StatusPasang;
  pasang: () => Promise<void>;
} {
  const status = useSyncExternalStore<StatusPasang>(
    subscribe,
    bacaStatus,
    () => 'belum-tahu',
  );
  return { status, pasang };
}

/** Jalan sekali tiap aplikasi selesai dipasang. fn harus stabil. */
export function useSaatTerpasang(fn: () => void) {
  useEffect(() => {
    pendengarTerpasang.add(fn);
    return () => {
      pendengarTerpasang.delete(fn);
    };
  }, [fn]);
}
