import Link from 'next/link';
import { EmptyState } from '@/components/ui/EmptyState';

export default function LaporanTidakAda() {
  return (
    <EmptyState
      as="h1"
      illustration="struk"
      title="Laporan tidak ditemukan"
      body="Bulannya salah tulis atau belum dimulai. Buka Rekap untuk memilih bulan lain."
      action={
        <Link
          href="/recap"
          className="inline-flex h-(--control-m) items-center rounded-control border border-line-strong bg-surface-raised px-4 text-body-strong text-fg transition-colors duration-(--dur-instant) hover:bg-surface-high"
        >
          Buka Rekap
        </Link>
      }
    />
  );
}
