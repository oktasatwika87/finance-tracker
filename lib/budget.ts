// Hitungan anggaran bulan berjalan. Murni, tanpa Supabase, jadi gampang
// dites. Impornya pakai akhiran .ts biar bisa dibaca node --test.
import {
  akhirBulan,
  awalBulan,
  bulanDariTanggal,
  geserBulan,
} from './transaction-range.ts';

export type BudgetStatus = 'aman' | 'mendekati' | 'lewat';

export type BudgetRow = {
  id: string;
  /** null artinya anggaran total. */
  category_id: string | null;
  monthly_limit: number;
};

export type PengeluaranKategori = {
  /** null buat transaksi tanpa kategori. Tetap masuk hitungan total. */
  categoryId: string | null;
  amount: number;
};

export type KategoriAnggaran = {
  id: string;
  name: string;
  type: 'income' | 'expense';
};

type Pemakaian = {
  budgetId: string;
  limit: number;
  spent: number;
  /** Sudah dibulatkan buat ditampilkan. Bisa lebih dari 100. */
  percent: number;
  status: BudgetStatus;
  /** Negatif kalau sudah lewat. */
  remaining: number;
};

export type BudgetTotal = Pemakaian & {
  /** Jatah per hari sampai akhir bulan, hari ini ikut dihitung. */
  perDayLeft: number;
  idealPercent: number;
};

export type BudgetCategory = Pemakaian & { categoryId: string; name: string };

export type BudgetOverview = {
  total: BudgetTotal | null;
  categories: BudgetCategory[];
  unbudgeted: { categoryId: string; name: string; spent: number }[];
};

export type BudgetAlert = {
  categoryName: string;
  percent: number;
  status: Exclude<BudgetStatus, 'aman'>;
};

const TINGKAT: Record<BudgetStatus, number> = { aman: 0, mendekati: 1, lewat: 2 };

// Dua angka di belakang koma, sama dengan kolom di DB. Tanpa ini sisa
// hitungan desimal (0.1 + 0.2) bisa bikin status meleset di batasnya.
function bulatkan(n: number): number {
  return Math.round(n * 100) / 100;
}

export function budgetStatus(spent: number, limit: number): BudgetStatus {
  if (spent >= limit) return 'lewat';
  return bulatkan(spent * 100) >= bulatkan(limit * 80) ? 'mendekati' : 'aman';
}

// Persen buat ditampilkan. Pembulatannya gak boleh nyebrang status, jadi
// 99,7% tetap 99 selama belum lewat.
export function budgetPercent(spent: number, limit: number): number {
  const persen = Math.round((spent / limit) * 100);
  const status = budgetStatus(spent, limit);
  if (status === 'aman') return Math.min(persen, 79);
  if (status === 'mendekati') return Math.min(persen, 99);
  return persen;
}

// Status baru kalau perubahan ini bikin statusnya naik, selain itu null.
export function budgetCrossing(
  before: number,
  after: number,
  limit: number,
): BudgetAlert['status'] | null {
  const sesudah = budgetStatus(bulatkan(after), limit);
  if (sesudah === 'aman') return null;
  const sebelum = budgetStatus(bulatkan(before), limit);
  return TINGKAT[sesudah] > TINGKAT[sebelum] ? sesudah : null;
}

// Sisa hari di bulan itu, hari ini ikut dihitung.
export function sisaHariBulan(today: string): number {
  const akhir = akhirBulan(bulanDariTanggal(today));
  return Number(akhir.slice(8, 10)) - Number(today.slice(8, 10)) + 1;
}

function hitungPemakaian(budget: BudgetRow, terpakai: number): Pemakaian {
  const limit = Number(budget.monthly_limit);
  const spent = bulatkan(terpakai);
  return {
    budgetId: budget.id,
    limit,
    spent,
    percent: budgetPercent(spent, limit),
    status: budgetStatus(spent, limit),
    remaining: bulatkan(limit - spent),
  };
}

// expenseByCategory isinya pengeluaran bulan berjalan sampai hari ini.
export function buildBudgetOverview({
  budgets,
  expenseByCategory,
  categories,
  today,
}: {
  budgets: BudgetRow[];
  expenseByCategory: PengeluaranKategori[];
  categories: KategoriAnggaran[];
  today: string;
}): BudgetOverview {
  const perKategori = new Map<string | null, number>();
  let semua = 0;
  for (const { categoryId, amount } of expenseByCategory) {
    const nilai = Number(amount) || 0;
    semua += nilai;
    perKategori.set(categoryId, (perKategori.get(categoryId) ?? 0) + nilai);
  }

  let total: BudgetTotal | null = null;
  const budgetTotal = budgets.find((b) => b.category_id === null);
  if (budgetTotal) {
    const pakai = hitungPemakaian(budgetTotal, semua);
    const hariIni = Number(today.slice(8, 10));
    const jumlahHari = Number(
      akhirBulan(bulanDariTanggal(today)).slice(8, 10),
    );
    total = {
      ...pakai,
      perDayLeft: Math.max(0, pakai.remaining) / sisaHariBulan(today),
      idealPercent: (hariIni / jumlahHari) * 100,
    };
  }

  const punyaAnggaran = new Map(budgets.map((b) => [b.category_id, b]));
  const terisi: BudgetCategory[] = [];
  const unbudgeted: BudgetOverview['unbudgeted'] = [];
  for (const k of categories) {
    if (k.type !== 'expense') continue;
    const spent = perKategori.get(k.id) ?? 0;
    const budget = punyaAnggaran.get(k.id);
    if (budget) {
      terisi.push({
        categoryId: k.id,
        name: k.name,
        ...hitungPemakaian(budget, spent),
      });
    } else {
      unbudgeted.push({
        categoryId: k.id,
        name: k.name,
        spent: bulatkan(spent),
      });
    }
  }

  // Urutannya dari pemakaian asli, bukan persen yang sudah dibulatkan.
  terisi.sort(
    (a, b) =>
      b.spent / b.limit - a.spent / a.limit || a.name.localeCompare(b.name),
  );
  unbudgeted.sort(
    (a, b) => b.spent - a.spent || a.name.localeCompare(b.name),
  );

  return { total, categories: terisi, unbudgeted };
}

export const BULAN_SARAN = 3;

export type PengeluaranTx = {
  category_id: string | null;
  amount: number;
  date: string;
};

export type SaranAnggaran = {
  /** Berapa bulan yang dirata-rata, 0 kalau belum ada datanya. */
  bulan: number;
  /** Rata-rata semua pengeluaran, buat anggaran total. */
  total: number;
  perKategori: Record<string, number>;
};

// Awal data yang perlu diambil buat halaman Anggaran.
export function awalDataAnggaran(today: string): string {
  return awalBulan(geserBulan(bulanDariTanggal(today), -BULAN_SARAN));
}

// Pisahkan pengeluaran jadi dua: bulan berjalan per kategori, dan saran
// batas dari rata-rata bulan sebelumnya.
//
// Yang baru mulai mencatat bulan lalu cuma punya satu bulan data. Kalau
// tetap dibagi tiga sarannya kekecilan, jadi pembaginya mulai dari bulan
// pertama yang ada isinya.
export function ringkasPengeluaran(
  tx: PengeluaranTx[],
  today: string,
): { expenseByCategory: PengeluaranKategori[]; saran: SaranAnggaran } {
  const bulanIni = bulanDariTanggal(today);
  const awal = awalDataAnggaran(today);
  const sekarang = new Map<string | null, number>();
  const lama = new Map<string | null, number>();
  let bulanPertama = bulanIni;

  for (const { category_id, amount, date } of tx) {
    if (date > today || date < awal) continue;
    const bulan = bulanDariTanggal(date);
    const tujuan = bulan === bulanIni ? sekarang : lama;
    tujuan.set(category_id, (tujuan.get(category_id) ?? 0) + Number(amount));
    if (bulan < bulanPertama) bulanPertama = bulan;
  }

  let bulan = 0;
  while (bulan < BULAN_SARAN && geserBulan(bulanIni, -bulan) > bulanPertama) {
    bulan += 1;
  }

  // Dibulatkan ke ribuan terdekat, biar enak dibaca.
  const rata = (jumlah: number) =>
    bulan === 0 ? 0 : Math.round(jumlah / bulan / 1000) * 1000;

  const perKategori: Record<string, number> = {};
  let semua = 0;
  for (const [id, jumlah] of lama) {
    semua += jumlah;
    if (id) perKategori[id] = rata(jumlah);
  }

  return {
    expenseByCategory: [...sekarang].map(([categoryId, amount]) => ({
      categoryId,
      amount: bulatkan(amount),
    })),
    saran: { bulan, total: rata(semua), perKategori },
  };
}
