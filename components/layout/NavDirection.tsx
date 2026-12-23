'use client';

import { createContext, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { NAV_ITEMS, TAB_ANGGARAN, isActive } from './nav-items';

export type Arah = 'awal' | 'kiri' | 'kanan';

type NavValue = {
  arah: Arah;
  /** Terisi kalau pindahnya antara tab Anggaran dan Rekap. */
  arahTab: 'kiri' | 'kanan' | null;
};

const NavContext = createContext<NavValue>({ arah: 'awal', arahTab: null });

// Indeks tab, buat tahu pindah ke kanan atau ke kiri. -1 kalau di luar tab.
function indeks(pathname: string): number {
  return NAV_ITEMS.findIndex((item) => isActive(pathname, item));
}

function indeksTab(pathname: string): number {
  return TAB_ANGGARAN.findIndex((tab) => pathname.startsWith(tab.href));
}

// Arah perpindahan tab. Pathname sebelumnya disimpan di state, bukan ref
// yang diubah saat render, jadi render pertama client sama dengan server
// dan arahnya 'awal'.
export function NavDirectionProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [sebelum, setSebelumnya] = useState<string | null>(null);
  const [arah, setArah] = useState<Arah>('awal');
  const [arahTab, setArahTab] = useState<NavValue['arahTab']>(null);

  // Pathname berubah berarti pindah tab, jadi arah ikut dari tab asal ke
  // tab tujuan. State-nya diganti saat render, bukan lewat effect, biar arah
  // yang lama gak sempat tampil.
  if (sebelum !== pathname) {
    const dari = sebelum === null ? -1 : indeks(sebelum);
    const ke = indeks(pathname);
    setSebelumnya(pathname);
    if (sebelum !== null && dari !== -1 && dari === ke) {
      // Masih di menu yang sama, jadi arah halamannya gak diubah. Kalau ikut
      // diubah, pembungkus luar muter animasinya lagi.
      setArahTab(indeksTab(pathname) > indeksTab(sebelum) ? 'kanan' : 'kiri');
    } else {
      setArahTab(null);
      setArah(dari === -1 || ke === -1 ? 'awal' : ke > dari ? 'kanan' : 'kiri');
    }
  }

  const value = useMemo(() => ({ arah, arahTab }), [arah, arahTab]);

  return <NavContext.Provider value={value}>{children}</NavContext.Provider>;
}

export function useNavDirection(): Arah {
  const { arah, arahTab } = useContext(NavContext);
  return arahTab ?? arah;
}

// Pembungkus isi halaman. Dari tab lain, isinya masuk dari arah tab tujuan:
// kiri atau kanan di HP, atas atau bawah di desktop karena menunya tegak.
// Waktu aplikasi baru dibuka pembungkusnya diam, soalnya tiap halaman sudah
// punya gerak masuk sendiri.
export function TransisiHalaman({ children }: { children: ReactNode }) {
  const { arah } = useContext(NavContext);

  return (
    <div
      className={arah === 'awal' ? undefined : `k-masuk-${arah}`}
      data-arah={arah}
    >
      {children}
    </div>
  );
}

// Pembungkus isi di bawah tab Anggaran dan Rekap. Tabnya mendatar di semua
// lebar layar, jadi geraknya selalu kiri-kanan.
export function TransisiTab({ children }: { children: ReactNode }) {
  const { arahTab } = useContext(NavContext);

  return (
    <div
      className={arahTab ? `k-tab-${arahTab}` : undefined}
      data-arah={arahTab ?? undefined}
    >
      {children}
    </div>
  );
}
