'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';

// Baris tombol di atas lembar laporan, gak ikut tercetak. Kembali berupa
// tautan karena laporan dibuka di tab baru, jadi gak ada riwayatnya.
export function TombolLaporan({ month }: { month: string }) {
  return (
    <div className="lp-tombol flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
      <Link
        href={`/recap?month=${month}`}
        className="inline-flex h-(--control-m) items-center gap-2 rounded-control border border-line-strong bg-surface-raised px-4 text-body-strong text-fg transition-[scale_var(--spring-snappy-dur)_var(--spring-snappy),background-color_var(--dur-instant)_linear] select-none hover:bg-surface-high active:scale-(--press-scale) motion-reduce:transition-colors"
      >
        <Icon name="kiri" size={20} />
        Kembali
      </Link>

      <Button onClick={() => window.print()} className="sm:order-2">
        Cetak / Simpan PDF
      </Button>

      {/* Di HP turun ke bawah dua tombol, di layar lebar di antaranya. */}
      <p className="w-full text-caption text-fg-muted sm:order-1 sm:ml-auto sm:w-auto">
        Di jendela cetak, pilih Simpan sebagai PDF.
      </p>
    </div>
  );
}
