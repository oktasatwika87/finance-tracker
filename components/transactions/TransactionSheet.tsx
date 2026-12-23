'use client';

import { useMemo, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { AmountInput } from '@/components/ui/AmountInput';
import { Button } from '@/components/ui/Button';
import { ChipGroup } from '@/components/ui/CategoryChip';
import { DateChipGroup } from '@/components/ui/DateChip';
import { PesanGalat } from '@/components/ui/PesanGalat';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { Sheet } from '@/components/ui/Sheet';
import { TextInput } from '@/components/ui/TextInput';
import { useToast } from '@/components/ui/Toast';
import type { BudgetAlert } from '@/lib/budget';
import { getCategoryChip } from '@/lib/category-style';
import { transactionSchema } from '@/lib/validations';
import type { Transaction } from '@/types';

export type SheetCategory = {
  id: string;
  name: string;
  type: 'income' | 'expense';
};

export type TransactionSheetMode =
  | { key: number; kind: 'add' }
  | { key: number; kind: 'edit'; tx: Transaction; onDelete?: () => void };

const JENIS = [
  { value: 'expense', label: 'Pengeluaran' },
  { value: 'income', label: 'Pemasukan' },
];

export type TransactionSheetProps = {
  open: boolean;
  /** Callback opsional dijalankan setelah history beneran udah balik. */
  onClose: (sesudah?: () => void) => void;
  mode: TransactionSheetMode | null;
  categories: SheetCategory[];
  /** Tanggal hari ini dari server, format YYYY-MM-DD. */
  today: string;
  /** Dipanggil dengan id transaksi yang baru disimpan. */
  onSaved: (id: string) => void;
  /** Dipanggil dengan id kategori waktu Lihat di toast anggaran ditekan. */
  onLihatAnggaran: (categoryId: string | null) => void;
  /** Kotak pemicu buat morph sheet dari tombol tambah. */
  origin?: () => DOMRect | null;
};

// Sheet transaksi: satu komponen buat tambah dan ubah. Di HP sheet dari
// bawah, di desktop dialog di tengah. Isinya buat HP dan desktop sama,
// cuma cara masuknya yang beda.
export function TransactionSheet({
  open,
  onClose,
  mode,
  categories,
  today,
  onSaved,
  onLihatAnggaran,
  origin,
}: TransactionSheetProps) {
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={mode?.kind === 'edit' ? 'Ubah transaksi' : 'Tambah transaksi'}
      variant="auto"
      origin={origin}
      focusId="nominal"
    >
      {mode ? (
        <FormTransaksi
          key={mode.key}
          mode={mode}
          categories={categories}
          today={today}
          onClose={onClose}
          onSaved={onSaved}
          onLihatAnggaran={onLihatAnggaran}
        />
      ) : null}
    </Sheet>
  );
}

type FormProps = {
  mode: TransactionSheetMode;
  categories: SheetCategory[];
  today: string;
  onClose: (sesudah?: () => void) => void;
  onSaved: (id: string) => void;
  onLihatAnggaran: (categoryId: string | null) => void;
};

function FormTransaksi({
  mode,
  categories,
  today,
  onClose,
  onSaved,
  onLihatAnggaran,
}: FormProps) {
  const router = useRouter();
  const { push } = useToast();

  const asal = mode.kind === 'edit' ? mode.tx : null;
  const bolehHapus = mode.kind === 'edit' ? mode.onDelete : undefined;

  const [type, setType] = useState<'income' | 'expense'>(
    asal?.type ?? 'expense',
  );
  const [amount, setAmount] = useState<number | null>(asal?.amount ?? null);
  const [categoryId, setCategoryId] = useState<string | null>(
    asal?.category_id ?? null,
  );
  const [note, setNote] = useState(asal?.note ?? '');
  const [date, setDate] = useState(asal?.date ?? today);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [galat, setGalat] = useState<string | null>(null);
  const [kirim, setKirim] = useState(false);
  const [getar, setGetar] = useState(0);
  const [gantian, setGantian] = useState(false);

  // Chip kategori cuma buat jenis transaksi yang sekarang.
  const cats = useMemo(
    () => categories.filter((c) => c.type === type),
    [categories, type],
  );
  const items = useMemo(
    () =>
      cats.map((c) => ({
        name: c.id,
        type: c.type,
        chip: getCategoryChip(c.name, c.type),
      })),
    [cats],
  );

  function bersihkan(field: string) {
    setErrors((e) => {
      if (!e[field]) return e;
      const baru = { ...e };
      delete baru[field];
      return baru;
    });
  }

  function gantiJenis(nilai: string) {
    const baru = nilai === 'income' ? 'income' : 'expense';
    if (baru === type) return;
    setType(baru);
    setGantian(true);
    // Kategori lama bukan milik jenis baru, jadi dilepas.
    if (categoryId) {
      const cocok = categories.find((c) => c.id === categoryId);
      if (!cocok || cocok.type !== baru) setCategoryId(null);
    }
  }

  // Transaksi ini bikin anggaran kategorinya mepet atau lewat. Toast-nya
  // nyusul sebentar, biar gak barengan sama toast tersimpan.
  function kabariAnggaran(data: {
    category_id: string | null;
    budgetAlert?: BudgetAlert | null;
  }) {
    const tanda = data.budgetAlert;
    if (!tanda) return;
    setTimeout(() => {
      push({
        message:
          tanda.status === 'lewat'
            ? `${tanda.categoryName} sudah lewat anggaran bulan ini`
            : `${tanda.categoryName} sudah ${tanda.percent}% dari anggaran bulan ini`,
        icon: 'peringatan',
        tone: 'warning',
        getar: true,
        action: {
          label: 'Lihat',
          onClick: () => {
            onLihatAnggaran(data.category_id);
            router.push('/budgets');
          },
        },
      });
    }, 400);
  }

  async function kirimData(e: FormEvent) {
    e.preventDefault();
    if (kirim) return;

    const hasil = transactionSchema.safeParse({
      amount: amount ?? 0,
      type,
      category_id: categoryId,
      note: note.trim() ? note.trim() : null,
      date,
    });

    if (!hasil.success) {
      const per: Record<string, string> = {};
      for (const isi of hasil.error.issues) {
        const kolom = String(isi.path[0] ?? '');
        if (!kolom || per[kolom]) continue;
        // Nominal kosong punya bahasanya sendiri, sisanya dari schema.
        per[kolom] =
          kolom === 'amount' && !amount ? 'Isi nominalnya dulu' : isi.message;
      }
      setErrors(per);
      if (per.amount) setGetar((n) => n + 1);
      return;
    }

    setGalat(null);
    setKirim(true);

    try {
      if (asal) {
        const body = bedanya(asal, hasil.data);
        // Gak ada field yang berubah, jadi sheet aja yang nutup. Baris
        // gak disorot dan gak ada yang perlu di-refresh.
        if (Object.keys(body).length === 0) {
          onClose();
          return;
        }

        const data = await kirimTransaksi(
          `/api/transactions/${asal.id}`,
          'PATCH',
          body,
          'Gagal menyimpan perubahan',
        );
        onSaved(data.id);
        push({ message: 'Perubahan disimpan' });
        kabariAnggaran(data);
      } else {
        const data = await kirimTransaksi(
          '/api/transactions',
          'POST',
          hasil.data,
          'Gagal menyimpan transaksi',
        );
        onSaved(data.id);
        push({ message: 'Transaksi tersimpan' });
        kabariAnggaran(data);
      }

      // Refresh-nya nunggu history beneran udah balik, biar navigasi
      // popstate gak membatalkan aksi router yang lagi jalan.
      onClose(() => router.refresh());
    } catch (err) {
      setGalat(
        err instanceof Error ? err.message : 'Terjadi kesalahan saat menyimpan',
      );
    } finally {
      setKirim(false);
    }
  }

  return (
    <form onSubmit={kirimData} className="relative grid gap-5">
      <SegmentedControl
        options={JENIS}
        value={type}
        onChange={gantiJenis}
        label="Jenis transaksi"
      />

      <AmountInput
        value={amount}
        onChange={(v) => {
          setAmount(v);
          bersihkan('amount');
        }}
        type={type}
        error={errors.amount}
        shakeKey={getar}
        autoFocus
      />

      <div className="relative grid gap-2">
        <span className="text-label text-fg-muted">Kategori</span>
        <ChipGroup
          label="Kategori"
          items={items}
          value={categoryId}
          bergiliran={gantian}
          onChange={(v) => {
            setCategoryId(v);
            bersihkan('category_id');
          }}
        />
        <PesanGalat teks={errors.category_id} />
      </div>

      <TextInput
        id="catatan"
        label="Catatan"
        placeholder="Mis. makan siang"
        value={note}
        maxLength={500}
        onChange={(e) => {
          setNote(e.target.value);
          bersihkan('note');
        }}
        error={errors.note}
      />

      <div className="relative grid gap-2">
        <span className="text-label text-fg-muted">Tanggal</span>
        <DateChipGroup
          value={date}
          today={today}
          onChange={(v) => {
            setDate(v);
            bersihkan('date');
          }}
        />
        <PesanGalat teks={errors.date} />
      </div>

      <PesanGalat teks={galat} />

      {bolehHapus ? (
        <div className="flex gap-2">
          <Button
            type="button"
            variant="destructive"
            size="l"
            icon="hapus"
            onClick={() => {
              onClose();
              bolehHapus();
            }}
          >
            Hapus
          </Button>
          <Button type="submit" variant="primary" size="l" block loading={kirim}>
            Simpan
          </Button>
        </div>
      ) : (
        <Button type="submit" variant="primary" size="l" block loading={kirim}>
          Simpan
        </Button>
      )}
    </form>
  );
}

// Field yang berubah saja yang dikirim saat ubah.
function bedanya(
  asal: Transaction,
  baru: {
    amount: number;
    type: string;
    category_id?: string | null;
    note?: string | null;
    date: string;
  },
) {
  const body: Record<string, unknown> = {};

  if (Number(baru.amount) !== Number(asal.amount)) body.amount = baru.amount;
  if (baru.type !== asal.type) body.type = baru.type;
  if ((baru.category_id ?? null) !== (asal.category_id ?? null)) {
    body.category_id = baru.category_id ?? null;
  }
  if ((baru.note ?? null) !== (asal.note ?? null)) {
    body.note = baru.note ?? null;
  }
  if (baru.date !== asal.date) body.date = baru.date;

  return body;
}

type HasilSimpan = {
  id: string;
  category_id: string | null;
  budgetAlert?: BudgetAlert | null;
};

// Kalau koneksinya putus, fetch melempar pesan bahasa Inggris dari browser.
// Diganti di sini biar gak sampai ke layar.
async function kirimTransaksi(
  url: string,
  method: 'POST' | 'PATCH',
  body: unknown,
  bawaan: string,
): Promise<HasilSimpan> {
  let res: Response;
  try {
    res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch (err) {
    console.error('Gagal mengirim transaksi', err);
    throw new Error(`${bawaan}. Cek koneksi internetmu.`);
  }
  if (res.status === 401) {
    throw new Error('Sesi kamu sudah habis. Muat ulang halaman, lalu masuk lagi.');
  }
  if (!res.ok) throw new Error(await pesanGagal(res, bawaan));
  return res.json();
}

// Ambil pesan dari respons API, kalau ada issues-nya digabung.
async function pesanGagal(res: Response, bawaan: string): Promise<string> {
  const data = await res.json().catch(() => null);
  if (!data || typeof data !== 'object') return bawaan;
  const issues = (data as { issues?: unknown }).issues;
  if (Array.isArray(issues) && issues.length > 0) {
    return issues.map((i) => String(i)).join(', ');
  }
  const pesan = (data as { error?: unknown }).error;
  return typeof pesan === 'string' && pesan ? pesan : bawaan;
}
