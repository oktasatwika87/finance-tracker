'use client';

import NumberFlow from '@number-flow/react';
import { useEffect, useMemo, useState } from 'react';
import { springEasing } from '@/lib/motion';

type Props = {
  value: number;
  // Durasi animasi transisi angka dalam ms. Lebih pendek saat scrub chart.
  durationMs?: number;
  className?: string;
  // Pakai easing pegas dari token --spring-* buat digit yang berputar.
  // Kosong = pakai easing bawaan (dashboard masih pakai yang ini).
  spring?: 'snappy' | 'smooth';
};

// AnimatedNumber membungkus NumberFlow dengan format Rupiah Indonesia.
// - Nilai awal tampil apa adanya: pakai mounted flag supaya render pertama
//   pakai <span> polos (no mismatch SSR/CSR), lalu swap ke NumberFlow di
//   frame berikutnya. Hasilnya: angka langsung terbaca, gak ada flash.
// - Saat prop `value` berubah, NumberFlow otomatis mentransisikan angka.
// - prefers-reduced-motion: NumberFlow otomatis hormati (lihat MotionConfig
//   di MotionProvider + setting `respectMotionPreference` default).
//
// `durationMs` jadi `transformTiming.duration` & `spinTiming.duration`
// di NumberFlow. Easing cubic-bezier(0.22, 1, 0.36, 1) = easeOut khas
// Motion; konstan biar gak loncat saat scrub. Kalau prop `spring` diisi,
// easing dan durasi diambil dari token --spring-* di globals.css.
const TIMING_EASING = 'cubic-bezier(0.22, 1, 0.36, 1)';

export function AnimatedNumber({ value, durationMs = 600, className, spring }: Props) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);

  // Pegas diambil dari token CSS, jadi nilainya sama dengan gerak DOM.
  // Baru dibaca setelah mount biar render server dan client sama.
  const timing = useMemo(() => {
    if (!mounted || !spring) {
      return { duration: durationMs, easing: TIMING_EASING };
    }
    return springEasing(spring);
  }, [mounted, spring, durationMs]);

  // Format untuk SSR/frame pertama.
  const fallback = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value);

  return (
    <span
      className={['tabular-nums inline-block', className].filter(Boolean).join(' ')}
    >
      {mounted ? (
        <NumberFlow
          value={Math.round(value)}
          locales="id-ID"
          format={{
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
          }}
          transformTiming={{ duration: timing.duration, easing: timing.easing }}
          spinTiming={{ duration: timing.duration, easing: timing.easing }}
        />
      ) : (
        // Frame pertama: tampil apa adanya. suppressHydrationWarning karena
        // NumberFlow nanti akan replace dengan versi ber-animasi.
        <span suppressHydrationWarning>{fallback}</span>
      )}
    </span>
  );
}
