import type { Metadata } from 'next';
import type { CSSProperties } from 'react';
import { HeaderLogo } from '@/components/layout/HeaderLogo';
import { CobaLagi } from '@/components/offline/CobaLagi';
import { EmptyState } from '@/components/ui/EmptyState';

export const metadata: Metadata = { title: 'Offline' };

// Disajikan service worker waktu halaman yang dibuka belum tersimpan dan
// jaringannya mati. Gak ditaruh di (dashboard) karena gak butuh sesi, dan
// gak ada navigasi karena halaman lain belum tentu tersimpan.
export default function OfflinePage() {
  return (
    <div className="flex min-h-dvh flex-col bg-canvas text-fg">
      <HeaderLogo />

      <main className="flex flex-1 flex-col items-center justify-center px-4 pt-4 pb-18 md:px-8 md:pt-6 md:pb-24">
        <div className="grid w-full max-w-[400px] grid-cols-[minmax(0,1fr)] md:gap-1">
          <div
            className="k-enter [&>div]:pb-2"
            style={{ '--i': 0 } as CSSProperties}
          >
            <EmptyState
              as="h1"
              illustration="colokan"
              title="Kamu lagi offline"
              body="Halaman ini belum tersimpan di perangkat. Sambungkan internet, lalu coba lagi."
            />
          </div>

          <div className="grid justify-items-center gap-3">
            <CobaLagi />

            <div
              className="k-enter grid justify-items-center gap-1 text-center"
              style={{ '--i': 2 } as CSSProperties}
            >
              {/* Tautan biasa, bukan Link: pindahnya harus lewat service
                  worker biar Beranda yang tersimpan bisa kebuka. */}
              <a
                href="/dashboard"
                className="inline-flex h-(--control-m) items-center rounded-control px-4 text-body-strong text-fg transition-colors duration-(--dur-instant) hover:bg-surface-raised"
              >
                Buka Beranda
              </a>
              <p className="max-w-[34ch] text-caption text-fg-muted">
                Beranda yang pernah dibuka tetap bisa dilihat tanpa internet,
                dengan data terakhir yang tersimpan.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
