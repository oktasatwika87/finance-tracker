import type { CSSProperties } from 'react';
import { AnimatedNumber } from '@/components/ui/AnimatedNumber';
import { Card } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';
import { cn } from '@/lib/cn';
import { formatBulanPanjang, formatRentang, formatRupiah } from '@/lib/format';
import type { Recap } from '@/lib/recap';

// Pemasukan, pengeluaran, saldo bersih, dan selisih pengeluaran dengan
// periode yang sama di bulan sebelumnya.
export function RingkasanCard({ rekap }: { rekap: Recap }) {
  const { summary, start, end, current } = rekap;
  const persen = summary.percentIncomeSpent;
  const namaBulan = current ? 'bulan ini' : formatBulanPanjang(start);

  return (
    <Card
      title="Ringkasan"
      action={
        <span key={end} className="k-fade text-caption text-fg-muted">
          {formatRentang(start, end)}
        </span>
      }
      className="flex flex-col"
    >
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-1 lg:gap-2">
        <Baris label="Pemasukan" nilai={summary.income} titik="bg-income" />
        <Baris label="Pengeluaran" nilai={summary.expense} titik="bg-expense" />
      </div>

      <div className="mt-3 flex items-baseline justify-between gap-3 border-t border-line pt-3 lg:mt-2 lg:pt-2">
        <span className="text-body text-fg-muted">Saldo bersih</span>
        <AnimatedNumber value={summary.net} spring="snappy" className="text-title" />
      </div>

      <div className="mt-5 hidden gap-2 lg:grid">
        <div className="h-2 overflow-hidden rounded-full bg-surface-sunken">
          <div
            className="k-ubah-x h-full rounded-full bg-expense"
            style={{ '--v': Math.min(persen ?? 0, 100) / 100 } as CSSProperties}
          />
        </div>
        <p className="text-caption text-fg-muted">
          {persen === null
            ? `Belum ada pemasukan ${current ? 'bulan ini' : `di ${namaBulan}`}`
            : `${persen}% dari pemasukan ${namaBulan} sudah keluar`}
        </p>
      </div>

      <Selisih rekap={rekap} />
    </Card>
  );
}

function Baris({
  label,
  nilai,
  titik,
}: {
  label: string;
  nilai: number;
  titik: string;
}) {
  return (
    <div className="grid min-w-0 justify-items-start gap-0.5 lg:flex lg:justify-between lg:gap-3">
      <span className="flex items-center gap-2 text-caption text-fg-muted lg:text-body">
        <span aria-hidden className={cn('size-2 shrink-0 rounded-full', titik)} />
        {label}
      </span>
      <AnimatedNumber
        value={nilai}
        spring="snappy"
        className="text-title lg:text-body-strong"
      />
    </div>
  );
}

function Selisih({ rekap }: { rekap: Recap }) {
  const { prevStart, prevEnd, prevSamePeriodExpense, deltaExpense } =
    rekap.summary;
  const adaArah =
    rekap.txCount > 0 && prevSamePeriodExpense > 0 && deltaExpense !== 0;

  // Bulan kosong jangan dibilang "lebih hemat", datanya memang belum ada.
  const [awal, akhir] =
    rekap.txCount === 0
      ? ['Belum ada transaksi untuk dibandingkan dengan ', '']
      : prevSamePeriodExpense === 0
        ? ['Tidak ada pengeluaran di ', ' untuk dibandingkan']
        : deltaExpense === 0
          ? ['Pengeluaran sama dengan ', '']
          : [
              `Pengeluaran ${formatRupiah(Math.abs(deltaExpense))} lebih ${
                deltaExpense < 0 ? 'hemat' : 'banyak'
              } dari `,
              '',
            ];

  return (
    <p className="mt-3 flex items-center gap-2 text-caption text-fg-muted lg:mt-auto lg:pt-4">
      {adaArah ? (
        <Icon
          name={deltaExpense < 0 ? 'turun' : 'naik'}
          size={16}
          className={cn(
            'shrink-0',
            deltaExpense < 0 ? 'text-income' : 'text-expense',
          )}
        />
      ) : null}
      <span key={rekap.month} className="k-fade">
        {awal}
        <span className="whitespace-nowrap">
          {formatRentang(prevStart, prevEnd)}
        </span>
        {akhir}
      </span>
    </p>
  );
}
