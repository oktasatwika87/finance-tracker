'use client';

import { useEffect, useState } from 'react';
import { formatRelatif } from '@/lib/format';

// Waktu relatif dari sebuah ISO string. null dulu sampai mount, biar render
// pertama client sama dengan server.
export function useWaktuRelatif(iso: string | null | undefined): string | null {
  const [hasil, setHasil] = useState<{ iso: string; teks: string } | null>(null);

  useEffect(() => {
    if (!iso) return;
    const timer = setTimeout(
      () => setHasil({ iso, teks: formatRelatif(iso, Date.now()) }),
      0,
    );
    return () => clearTimeout(timer);
  }, [iso]);

  // Teks lama jangan sampai nempel ke waktu yang baru.
  return hasil && hasil.iso === iso ? hasil.teks : null;
}
