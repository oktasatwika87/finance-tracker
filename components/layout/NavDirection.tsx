'use client';

import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { NAV_ITEMS } from './nav-items';

export type Arah = 'awal' | 'kiri' | 'kanan';

const NavContext = createContext<Arah>('awal');

// Indeks tab, buat tahu pindah ke kanan atau ke kiri. -1 kalau di luar tab.
function indeks(pathname: string): number {
  return NAV_ITEMS.findIndex((item) =>
    pathname === item.href || pathname.startsWith(`${item.href}/`),
  );
}

// Arah perpindahan tab. Pathname sebelumnya disimpan di state, bukan ref
// yang diubah saat render, jadi render pertama client sama dengan server
// dan arahnya 'awal'.
export function NavDirectionProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [sebelum, setSebelumnya] = useState<string | null>(null);
  const [arah, setArah] = useState<Arah>('awal');

  // Pathname berubah berarti pindah tab, jadi arah ikut dari tab asal ke
  // tab tujuan. Perubahan state ini terjadi saat render, pola yang sama kayak React
  // sendiri buat nyimpen nilai render sebelumnya.
  if (sebelum !== pathname) {
    const dari = sebelum === null ? -1 : indeks(sebelum);
    const ke = indeks(pathname);
    setSebelumnya(pathname);
    setArah(dari === -1 || ke === -1 ? 'awal' : ke > dari ? 'kanan' : 'kiri');
  }

  return <NavContext.Provider value={arah}>{children}</NavContext.Provider>;
}

export function useNavDirection(): Arah {
  return useContext(NavContext);
}

// Pembungkus isi halaman. Isi masuk dari arah tab tujuan.
export function TransisiHalaman({ children }: { children: ReactNode }) {
  const arah = useNavDirection();
  const pathname = usePathname();

  // Dashboard punya intro sendiri: kartu masuk satu-satu. Kalau pembungkus
  // juga bergerak, geraknya dobel. Transaksi, Analisis, dan Rekap juga
  // begitu.
  const diDashboard = pathname === '/dashboard';
  const introSendiri = ['/transactions', '/insights', '/recap'].some((p) =>
    pathname.startsWith(p),
  );

  // Dari tab lain, isinya masuk dari arah tab tanpa jeda per baris.
  if (introSendiri) {
    const kelas =
      arah === 'kanan'
        ? 'k-masuk-kanan'
        : arah === 'kiri'
          ? 'k-masuk-kiri'
          : '';
    return (
      <div className={kelas} data-arah={arah}>
        {children}
      </div>
    );
  }

  const kelas =
    arah === 'kanan'
      ? 'k-enter-right'
      : arah === 'kiri'
        ? 'k-enter-left'
        : diDashboard
          ? ''
          : 'k-enter';

  return (
    <div className={kelas} data-arah={arah}>
      {children}
    </div>
  );
}
