import type { CSSProperties } from 'react';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Sheet } from '@/components/ui/Sheet';
import { formatBulanTahunPanjang } from '@/lib/format';

// Dua pilihan ekspor buat bulan yang lagi dibuka di Rekap. Dua-duanya
// tautan biasa, jadi unduhan dan tab barunya diurus browser.
export function EksporSheet({
  open,
  onClose,
  month,
}: {
  open: boolean;
  onClose: () => void;
  month: string;
}) {
  const bulan = formatBulanTahunPanjang(month);

  return (
    <Sheet open={open} onClose={onClose} title="Ekspor">
      <div className="grid gap-3">
        <Pilihan
          i={0}
          icon="transaksi"
          judul={`Transaksi ${bulan} (CSV)`}
          isi="Bisa dibuka di Excel atau Google Sheets"
          href={`/api/export/transactions?month=${month}`}
          download
          onClick={onClose}
        />
        <Pilihan
          i={1}
          icon="kalender"
          judul={`Laporan ${bulan} (PDF)`}
          isi="Dibuka di tab baru, lalu pilih Simpan sebagai PDF"
          href={`/report/${month}`}
          target="_blank"
          rel="noopener"
          onClick={onClose}
        />
      </div>
    </Sheet>
  );
}

function Pilihan({
  i,
  icon,
  judul,
  isi,
  ...tautan
}: {
  i: number;
  icon: IconName;
  judul: string;
  isi: string;
  href: string;
  download?: boolean;
  target?: string;
  rel?: string;
  onClick: () => void;
}) {
  return (
    <a
      {...tautan}
      style={{ '--i': i } as CSSProperties}
      className="acc-enter grid grid-cols-[40px_minmax(0,1fr)_20px] items-center gap-x-3 rounded-control border border-line-strong p-4 text-fg transition-[scale_var(--spring-snappy-dur)_var(--spring-snappy),background-color_var(--dur-instant)_linear] [-webkit-tap-highlight-color:transparent] hover:bg-surface-high active:scale-(--press-scale-card) motion-reduce:transition-colors"
    >
      <span className="grid size-10 place-items-center rounded-full border border-line bg-surface-high">
        <Icon name={icon} size={20} />
      </span>
      <span className="grid min-w-0">
        <span className="text-body-strong">{judul}</span>
        <span className="text-caption text-fg-muted">{isi}</span>
      </span>
      <Icon name="kanan" size={20} className="text-fg-muted" />
    </a>
  );
}
