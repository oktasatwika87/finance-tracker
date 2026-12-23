'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { AmountInput } from '@/components/ui/AmountInput';
import { AnimatedNumber } from '@/components/ui/AnimatedNumber';
import { Button } from '@/components/ui/Button';
import { CategoryIcon } from '@/components/ui/CategoryIcon';
import { Icon } from '@/components/ui/Icon';
import { PesanGalat } from '@/components/ui/PesanGalat';
import { Sheet } from '@/components/ui/Sheet';
import { useToast } from '@/components/ui/Toast';
import { budgetPercent, type BudgetRow } from '@/lib/budget';
import { cn } from '@/lib/cn';
import { formatRupiah } from '@/lib/format';
import { budgetSchema } from '@/lib/validations';

export type TargetAnggaran = {
  key: number;
  /** null buat anggaran total. */
  categoryId: string | null;
  name: string;
  /** Pengeluaran bulan ini, buat pembanding. */
  spent: number;
  /** Rata-rata bulan sebelumnya. 0 kalau belum ada datanya. */
  saran: number;
  bulanSaran: number;
  /** Batas yang sudah ada, null kalau baru mau diatur. */
  budget: BudgetRow | null;
};

type Aksi = {
  onClose: (sesudah?: () => void) => void;
  /** Dipanggil sebelum dikirim, buat batalin hapus yang masih nunggu. */
  sebelumSimpan: (categoryId: string | null) => Promise<void>;
  onSaved: (budget: BudgetRow) => void;
  onHapus: (budget: BudgetRow) => void;
};

// Sheet atur dan ubah batas anggaran, di desktop jadi dialog.
export function BudgetSheet({
  open,
  target,
  ...aksi
}: { open: boolean; target: TargetAnggaran | null } & Aksi) {
  return (
    <Sheet
      open={open}
      onClose={aksi.onClose}
      title={target?.budget ? 'Ubah anggaran' : 'Atur anggaran'}
      focusId="batas"
    >
      {target ? (
        <FormAnggaran key={target.key} target={target} {...aksi} />
      ) : null}
    </Sheet>
  );
}

function FormAnggaran({
  target,
  onClose,
  sebelumSimpan,
  onSaved,
  onHapus,
}: { target: TargetAnggaran } & Aksi) {
  const router = useRouter();
  const { push } = useToast();
  const { budget, categoryId, saran } = target;
  const batasLama = budget ? Number(budget.monthly_limit) : null;

  const [amount, setAmount] = useState<number | null>(batasLama);
  const [salah, setSalah] = useState<string>();
  const [getar, setGetar] = useState(0);
  const [galat, setGalat] = useState<string | null>(null);
  const [kirim, setKirim] = useState(false);

  // Waktu nominalnya baru diketik satu dua angka, persennya jutaan. Yang
  // begitu gak usah ditampilkan.
  const persen = amount ? budgetPercent(target.spent, amount) : null;

  function ganti(nilai: number | null) {
    setAmount(nilai);
    setSalah(undefined);
  }

  async function simpan(e: FormEvent) {
    e.preventDefault();
    if (kirim) return;

    const hasil = budgetSchema.safeParse({
      category_id: categoryId,
      monthly_limit: amount ?? 0,
    });
    if (!hasil.success) {
      setSalah(
        amount ? hasil.error.issues[0].message : 'Isi nominalnya dulu',
      );
      setGetar((n) => n + 1);
      return;
    }
    if (amount === batasLama) {
      onClose();
      return;
    }

    setGalat(null);
    setKirim(true);
    try {
      await sebelumSimpan(categoryId);
      const res = await fetch('/api/budgets', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(hasil.data),
      });
      if (!res.ok) throw new Error(`Status ${res.status}`);
      onSaved((await res.json()) as BudgetRow);
      push({ message: 'Anggaran disimpan' });
      onClose(() => router.refresh());
    } catch (err) {
      console.error('Gagal menyimpan anggaran', err);
      setGalat('Gagal menyimpan anggaran. Coba lagi.');
    } finally {
      setKirim(false);
    }
  }

  const tombolSimpan = (
    <Button type="submit" size="l" block loading={kirim}>
      Simpan
    </Button>
  );

  return (
    <form onSubmit={simpan} className="relative grid gap-5">
      <div className="grid justify-items-center gap-2 text-center">
        {categoryId ? (
          <CategoryIcon categoryName={target.name} type="expense" />
        ) : (
          <span
            aria-hidden
            className="grid size-10 place-items-center rounded-full border border-line bg-surface-high"
          >
            <Icon name="anggaran" size={20} />
          </span>
        )}
        <div className="grid gap-0.5">
          <span className="text-title">{target.name}</span>
          <span className="text-caption tabular-nums text-fg-muted">
            Pengeluaran bulan ini {formatRupiah(target.spent)}
            {persen !== null && persen <= 999 ? (
              <>
                {' · '}
                <AnimatedNumber value={persen} satuan="persen" spring="snappy" />
                {' dari batas ini'}
              </>
            ) : null}
          </span>
        </div>
      </div>

      <AmountInput
        id="batas"
        label="Batas per bulan"
        value={amount}
        onChange={ganti}
        error={salah}
        shakeKey={getar}
        autoFocus
      />

      <div className="grid justify-items-center gap-3 text-center">
        {saran > 0 ? (
          <button
            type="button"
            aria-pressed={amount === saran}
            onClick={() => ganti(saran)}
            className={cn(
              'k-sentuh inline-flex h-(--control-s) items-center rounded-full border px-3 text-body tabular-nums whitespace-nowrap',
              'transition-[scale_var(--spring-snappy-dur)_var(--spring-snappy),background-color_var(--dur-instant)_linear,border-color_var(--dur-instant)_linear]',
              'active:scale-(--press-scale)',
              amount === saran
                ? 'border-brand bg-brand-soft'
                : 'border-line-strong [@media(hover:hover)]:hover:bg-surface-high',
            )}
          >
            {target.bulanSaran > 1
              ? `Rata-rata ${target.bulanSaran} bulan`
              : 'Bulan lalu'}{' '}
            {formatRupiah(saran)}
          </button>
        ) : null}
        <p className="text-caption text-fg-muted">
          Berlaku tiap bulan sampai kamu ubah.
        </p>
      </div>

      <PesanGalat teks={galat} />

      {budget ? (
        <div className="flex gap-2">
          <Button
            variant="destructive"
            size="l"
            icon="hapus"
            aria-label="Hapus anggaran"
            disabled={kirim}
            onClick={() => {
              onClose();
              onHapus(budget);
            }}
          >
            Hapus
          </Button>
          {tombolSimpan}
        </div>
      ) : (
        tombolSimpan
      )}
    </form>
  );
}
