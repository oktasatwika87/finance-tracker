import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';
import { Stat } from '@/components/ui/Stat';
import type { BudgetTotal } from '@/lib/budget';
import { formatRupiah } from '@/lib/format';
import { BarAnggaran, StatusAnggaran } from './BarAnggaran';

// "Sekitar", jadi dibulatkan ke bawah ke ratusan. Angka kecil dibiarkan.
function jatahPerHari(n: number): number {
  return n >= 1000 ? Math.floor(n / 100) * 100 : Math.floor(n);
}

// Kartu anggaran total. Seluruh kartunya bisa diketuk buat ubah batas.
export function TotalCard({
  total,
  terpakai,
  onAtur,
}: {
  total: BudgetTotal | null;
  /** Pengeluaran bulan ini, dipakai kalau batas totalnya belum ada. */
  terpakai: number;
  onAtur: () => void;
}) {
  if (!total) {
    return (
      <Card className="flex flex-wrap items-end justify-between gap-4">
        <Stat
          label="Total bulan ini"
          value={terpakai}
          size="l"
          note="Belum ada batas total"
        />
        <Button variant="secondary" onClick={onAtur}>
          Atur anggaran total
        </Button>
      </Card>
    );
  }

  return (
    <Card className="relative grid gap-4 transition-[scale_var(--spring-snappy-dur)_var(--spring-snappy),background-color_var(--dur-instant)_linear] has-[>button:active]:scale-(--press-scale-card) md:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] md:items-end md:gap-8 [@media(hover:hover)]:hover:bg-surface-raised">
      <Stat
        label="Total bulan ini"
        value={total.spent}
        size="l"
        note={`dari ${formatRupiah(total.limit)}`}
      />

      <div className="grid min-w-0 gap-[30px] md:pr-8">
        <BarAnggaran
          nama="anggaran total"
          spent={total.spent}
          limit={total.limit}
          percent={total.percent}
          status={total.status}
          laju={total.idealPercent}
        />
        <StatusAnggaran
          status={total.status}
          remaining={total.remaining}
          tambahan={`sekitar ${formatRupiah(jatahPerHari(total.perDayLeft))} per hari`}
        />
      </div>

      <Icon
        name="kanan"
        size={20}
        className="absolute top-4 right-4 text-fg-muted md:top-5 md:right-5"
      />
      <button
        type="button"
        aria-label="Ubah anggaran total"
        onClick={onAtur}
        className="absolute inset-0 cursor-pointer rounded-[inherit] [-webkit-tap-highlight-color:transparent]"
      />
    </Card>
  );
}
