'use client';

import { useEffect, useState } from 'react';

// "3 jam lalu", "kemarin", "2 hari yang lalu".
const relFmt = new Intl.RelativeTimeFormat('id-ID', { numeric: 'auto' });

function relativeTime(iso: string): string {
  const diffMs = new Date(iso).getTime() - Date.now();
  const absSec = Math.abs(diffMs) / 1000;

  // Pilih satuan terbesar yang masih >= 1.
  if (absSec < 60) return 'baru saja';
  if (absSec < 3600) return relFmt.format(Math.round(diffMs / 60000), 'minute');
  if (absSec < 86400) return relFmt.format(Math.round(diffMs / 3600000), 'hour');
  if (absSec < 86400 * 30)
    return relFmt.format(Math.round(diffMs / 86400000), 'day');
  if (absSec < 86400 * 365)
    return relFmt.format(Math.round(diffMs / (86400000 * 30)), 'month');
  return relFmt.format(Math.round(diffMs / (86400000 * 365)), 'year');
}

// Waktu relatif dari sebuah ISO string. null dulu sampai mount, biar render
// pertama client sama dengan server.
export function useWaktuRelatif(iso: string | null | undefined): string | null {
  const [hasil, setHasil] = useState<{ iso: string; teks: string } | null>(null);

  useEffect(() => {
    if (!iso) return;
    const timer = setTimeout(
      () => setHasil({ iso, teks: relativeTime(iso) }),
      0,
    );
    return () => clearTimeout(timer);
  }, [iso]);

  // Teks lama jangan sampai nempel ke waktu yang baru.
  return hasil && hasil.iso === iso ? hasil.teks : null;
}
