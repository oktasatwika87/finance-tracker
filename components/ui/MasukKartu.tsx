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
// langsung tampil tanpa gerak sendiri.
export function MasukKartu({
  i,
  children,
  className,
}: {
  /** Urutan masuk kartu, dikali jeda stagger. */
  i: number;
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const arah = useNavDirection();
  // 'intro' = kartu di atas lipatan, animasi intro dari render pertama.
  // 'tahan' = kartu di bawah lipatan, menunggu kelihatan.
  // 'muncul' = kartu di bawah lipatan yang sudah kelihatan.
  const [fase, setFase] = useState<'intro' | 'tahan' | 'muncul'>('intro');

  useLayoutEffectClient(() => {
    // Pindah tab: isi digeser pembungkus halaman, jadi kartu langsung
    // tampil tanpa gerak sendiri.
    if (arah !== 'awal') return;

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
  }, [arah]);

  const kelas =
    arah !== 'awal' ? '' : fase === 'tahan' ? 'k-tahan' : 'k-muncul';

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
