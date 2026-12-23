'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { useNavDirection } from '@/components/layout/NavDirection';
import { cn } from '@/lib/cn';

// Di server pakai useEffect, biar Next tidak protes soal useLayoutEffect
// di server.
const useLayoutEffectClient =
  typeof window === 'undefined' ? useEffect : useLayoutEffect;

// Pembungkus kartu di grid dashboard.
//
// Intro-nya jalan dari CSS, jadi kartu langsung kelihatan walau JavaScript
// belum siap. Kartu di atas lipatan cukup sekali itu. Kartu di bawah
// lipatan ditahan dulu, baru muncul pas pertama kali kelihatan, tanpa
// nunggu jeda stagger.
//
// Kalau pindah tab, yang gerak cuma pembungkus halaman, jadi kartu
// langsung tampil tanpa gerak sendiri. Pengecualiannya `isiTumbuh`: kartunya
// tetap diam, tapi bar di dalamnya tumbuh pas pertama kali kelihatan.
export function MasukKartu({
  i,
  children,
  className,
  isiTumbuh = false,
  paksaIntro = false,
}: {
  /** Urutan masuk kartu, dikali jeda stagger. */
  i: number;
  children: ReactNode;
  className?: string;
  /** Bar di dalam kartu tetap tumbuh walau halamannya dibuka dari tab lain. */
  isiTumbuh?: boolean;
  /** Jalankan intro lengkap, dari tab mana pun halamannya dibuka. */
  paksaIntro?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const arahNav = useNavDirection();
  const arah = paksaIntro ? 'awal' : arahNav;
  // 'intro' = kartu di atas lipatan, animasi intro dari render pertama.
  // 'tahan' = kartu di bawah lipatan, menunggu kelihatan.
  // 'muncul' = kartu di bawah lipatan yang sudah kelihatan.
  const [fase, setFase] = useState<'intro' | 'tahan' | 'muncul'>('intro');

  useLayoutEffectClient(() => {
    // Pindah tab: isi digeser pembungkus halaman, jadi kartu langsung
    // tampil tanpa gerak sendiri.
    if (arah !== 'awal' && !isiTumbuh) return;

    const el = ref.current;
    if (!el) return;

    // Di atas lipatan: biarkan animasi intro yang dari render pertama.
    if (el.getBoundingClientRect().top < window.innerHeight) return;

    setFase('tahan');

    if (typeof IntersectionObserver === 'undefined') {
      setFase('muncul');
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        setFase('muncul');
        io.disconnect();
      },
      { rootMargin: '0px 0px -8% 0px' },
    );
    io.observe(el);

    return () => io.disconnect();
  }, [arah, isiTumbuh]);

  const tahan = fase === 'tahan';
  let kelas = '';
  if (arah === 'awal') kelas = tahan ? 'k-tahan' : 'k-muncul';
  else if (isiTumbuh) kelas = tahan ? 'k-isi is-tahan' : 'k-isi';

  return (
    <div
      ref={ref}
      className={cn(className, kelas)}
      style={{ '--i': fase === 'muncul' ? 0 : i } as CSSProperties}
    >
      {children}
    </div>
  );
}
