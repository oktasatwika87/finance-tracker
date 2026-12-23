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
  // tab tujuan. State-nya diganti saat render, bukan lewat effect, biar arah
  // yang lama gak sempat tampil.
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

// Pembungkus isi halaman. Dari tab lain, isinya masuk dari arah tab tujuan:
// kiri atau kanan di HP, atas atau bawah di desktop karena menunya tegak.
// Waktu aplikasi baru dibuka pembungkusnya diam, soalnya tiap halaman sudah
// punya gerak masuk sendiri.
export function TransisiHalaman({ children }: { children: ReactNode }) {
  const arah = useNavDirection();

  return (
    <div
      className={arah === 'awal' ? undefined : `k-masuk-${arah}`}
      data-arah={arah}
    >
      {children}
    </div>
  );
}
