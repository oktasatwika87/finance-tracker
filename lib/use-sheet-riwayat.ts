'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

// Buka tutup sheet yang ikut history, jadi tombol back Android (dan tombol
// back browser) nutup sheet, bukan pindah halaman.
export function useSheetRiwayat() {
  const [open, setOpen] = useState(false);
  // Ada entri history yang masih "dipinjam" buat sheet ini.
  const dipinjam = useRef(false);
  // Sedang ada history.back() yang lagi jalan.
  const balik = useRef(false);
  // Aksi yang nunggu history beneran udah balik.
  const lanjut = useRef<(() => void) | null>(null);

  useEffect(() => {
    const onPop = () => {
      // Ini balik dari history.back() milik kita sendiri.
      if (balik.current) {
        balik.current = false;
        const aksi = lanjut.current;
        lanjut.current = null;
        // Ditunda sebentar, biar handler popstate milik Next selesai dulu.
        if (aksi) setTimeout(aksi, 0);
        return;
      }
      if (!dipinjam.current) return;
      dipinjam.current = false;
      setOpen(false);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const buka = useCallback(() => {
    setOpen(true);
    // Sheetnya udah kebuka, jadi jangan push history lagi.
    if (dipinjam.current) return;
    window.history.pushState(
      { ...(window.history.state ?? {}), sheetTerbuka: true },
      '',
    );
    dipinjam.current = true;
  }, []);

  // Tutup sheet dan kembalikan history ke posisi semula, jadi gak
  // ninggalin entri history dobel. `sesudah` dijalanin tepat sekali,
  // setelah history beneran udah balik, karena navigasi popstate bisa
  // membatalkan aksi router yang lagi jalan.
  const tutup = useCallback((sesudah?: () => void) => {
    setOpen(false);

    if (balik.current) {
      // Ada yang lagi balik, tunggu handler popstate.
      return;
    }

    if (dipinjam.current) {
      dipinjam.current = false;
      balik.current = true;
      lanjut.current = sesudah ?? null;
      window.history.back();

      // Jaring pengaman kalau popstate-nya gak pernah datang.
      window.setTimeout(() => {
        if (!balik.current) return;
        balik.current = false;
        const aksi = lanjut.current;
        lanjut.current = null;
        aksi?.();
      }, 500);
      return;
    }

    sesudah?.();
  }, []);

  return { open, buka, tutup };
}
