import type { createClient } from '@/lib/supabase/server';
import { getToday } from '@/lib/date';
import {
  awalDataAnggaran,
  budgetCrossing,
  budgetPercent,
  ringkasPengeluaran,
  type BudgetAlert,
  type BudgetRow,
  type KategoriAnggaran,
  type PengeluaranKategori,
  type PengeluaranTx,
  type SaranAnggaran,
} from '@/lib/budget';
import { namaKategoriTx } from '@/lib/recap';
import { awalBulan, bulanDariTanggal } from '@/lib/transaction-range';

type Supabase = Awaited<ReturnType<typeof createClient>>;

type Tx = {
  amount: number;
  type: string;
  category_id: string | null;
  date: string;
};

const UKURAN_HALAMAN = 1000;

// Total pengeluaran satu kategori. Diambil bertahap karena Supabase
// membatasi jumlah baris per respons.
async function totalKategori(
  supabase: Supabase,
  categoryId: string,
  start: string,
  end: string,
): Promise<number> {
  let total = 0;
  let terbaca = 0;

  for (;;) {
    const { data, error, count } = await supabase
      .from('transactions')
      .select('amount', { count: 'exact' })
      .eq('type', 'expense')
      .eq('category_id', categoryId)
      .gte('date', start)
      .lte('date', end)
      .order('id', { ascending: true })
      .range(terbaca, terbaca + UKURAN_HALAMAN - 1);

    if (error) throw error;
    for (const baris of data ?? []) total += Number(baris.amount) || 0;
    terbaca += data?.length ?? 0;
    if (!data?.length || terbaca >= (count ?? 0)) break;
  }

  return total;
}

// Cek apakah transaksi yang baru disimpan bikin status anggaran kategorinya
// naik. `lama` null kalau transaksinya baru dibuat.
//
// Transaksinya sudah kesimpan waktu ini jalan, jadi kalau hitungannya gagal
// cukup dicatat dan tandanya kosong.
export async function cekTandaAnggaran(
  supabase: Supabase,
  lama: Tx | null,
  baru: Tx,
): Promise<BudgetAlert | null> {
  try {
    const today = getToday();
    const start = awalBulan(bulanDariTanggal(today));
    const kategori = baru.category_id;
    const dihitung = (tx: Tx) =>
      tx.type === 'expense' &&
      tx.category_id === kategori &&
      tx.date >= start &&
      tx.date <= today;

    if (!kategori || !dihitung(baru)) return null;

    const { data: budget, error } = await supabase
      .from('budgets')
      .select('monthly_limit, categories(name)')
      .eq('category_id', kategori)
      .maybeSingle();
    if (error) throw error;
    if (!budget) return null;

    // Total sebelumnya dihitung mundur dari total sekarang, jadi cukup
    // sekali baca.
    const sesudah = await totalKategori(supabase, kategori, start, today);
    const sebelum =
      sesudah -
      Number(baru.amount) +
      (lama && dihitung(lama) ? Number(lama.amount) : 0);

    const limit = Number(budget.monthly_limit);
    const status = budgetCrossing(sebelum, sesudah, limit);
    if (!status) return null;

    return {
      categoryName: namaKategoriTx(budget.categories),
      percent: budgetPercent(sesudah, limit),
      status,
    };
  } catch (err) {
    console.error('Gagal cek anggaran transaksi', err);
    return null;
  }
}

export type DataAnggaran = {
  budgets: BudgetRow[];
  categories: KategoriAnggaran[];
  /** Pengeluaran bulan berjalan sampai hari ini. */
  expenseByCategory: PengeluaranKategori[];
  saran: SaranAnggaran;
};

// Bahan buat halaman Anggaran. Statusnya dihitung di komponen lewat
// buildBudgetOverview, soalnya anggaran yang lagi nunggu dihapus harus
// langsung hilang dari hitungan.
export async function ambilAnggaran(
  supabase: Supabase,
  today: string,
): Promise<DataAnggaran> {
  const [budgets, categories, tx] = await Promise.all([
    supabase.from('budgets').select('id, category_id, monthly_limit'),
    supabase
      .from('categories')
      .select('id, name, type')
      .eq('type', 'expense')
      .order('name', { ascending: true }),
    ambilPengeluaran(supabase, awalDataAnggaran(today), today),
  ]);

  if (budgets.error) throw budgets.error;
  if (categories.error) throw categories.error;

  return {
    budgets: budgets.data as BudgetRow[],
    categories: categories.data as KategoriAnggaran[],
    ...ringkasPengeluaran(tx, today),
  };
}

async function ambilPengeluaran(
  supabase: Supabase,
  start: string,
  end: string,
): Promise<PengeluaranTx[]> {
  const rows: PengeluaranTx[] = [];

  for (;;) {
    const { data, error, count } = await supabase
      .from('transactions')
      .select('amount, category_id, date', { count: 'exact' })
      .eq('type', 'expense')
      .gte('date', start)
      .lte('date', end)
      .order('date', { ascending: true })
      .order('id', { ascending: true })
      .range(rows.length, rows.length + UKURAN_HALAMAN - 1);

    if (error) throw error;
    rows.push(...((data ?? []) as PengeluaranTx[]));
    if (!data?.length || rows.length >= (count ?? 0)) break;
  }

  return rows;
}
