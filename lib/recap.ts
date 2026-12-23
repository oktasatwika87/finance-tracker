// Hitungan halaman Rekap untuk satu bulan. Murni dari daftar transaksi,
// tanpa Supabase, jadi gampang dites.
//
// Aturannya sama dengan kartu di Beranda: tanggal dibaca sebagai tanggal
// kalender (YYYY-MM-DD) dan transaksi setelah hari ini tidak dihitung.
//
// Impornya pakai akhiran .ts supaya file ini bisa dibaca langsung sama
// node --test.
import {
  akhirBulan,
  awalBulan,
  bulanDariTanggal,
  geserBulan,
} from './transaction-range.ts';

/** Jumlah bulan di kartu Tren. */
export const JUMLAH_BULAN_TREN = 6;

/** Bulan paling lama yang bisa dibuka. */
export const BULAN_PALING_LAMA = '2000-01';

// Kategori yang tampil sendiri-sendiri. Sisanya digabung jadi "Lainnya".
const KATEGORI_TERATAS = 5;

const POLA_BULAN = /^\d{4}-(0[1-9]|1[0-2])$/;

type NamaKategori = { name: string } | { name: string }[] | null;

export type RecapTx = {
  amount: number;
  type: 'income' | 'expense';
  date: string;
  categories?: NamaKategori;
};

export type KategoriAmount = { categoryName: string; amount: number };

export type RecapTren = {
  month: string;
  income: number;
  expense: number;
  net: number;
};

export type Recap = {
  month: string;
  start: string;
  /** Akhir periode. Di bulan berjalan berhenti di hari ini. */
  end: string;
  /** Bulan ini masih jalan, jadi angkanya baru sampai hari ini. */
  current: boolean;
  txCount: number;
  summary: {
    income: number;
    expense: number;
    net: number;
    prevStart: string;
    prevEnd: string;
    prevSamePeriodExpense: number;
    deltaExpense: number;
    /** null kalau belum ada pemasukan. Bisa lebih dari 100. */
    percentIncomeSpent: number | null;
  };
  daily: { day: number; expense: number | null }[];
  dailyAverage: number;
  biggestDay: { date: string; expense: number } | null;
  byCategory: KategoriAmount[];
  trend: RecapTren[];
};

// Bulan yang boleh dibuka: formatnya benar dan bukan bulan depan.
export function bulanRekapValid(
  bulan: string | null | undefined,
  today: string,
): bulan is string {
  return (
    typeof bulan === 'string' &&
    POLA_BULAN.test(bulan) &&
    bulan >= BULAN_PALING_LAMA &&
    bulan <= bulanDariTanggal(today)
  );
}

// Enam bulan yang berakhir di bulan ini. Kalau yang dipilih lebih lama dari
// itu, jendelanya mundur sampai bulan terpilih jadi yang paling kanan.
export function jendelaTren(bulan: string, today: string): string[] {
  const bulanIni = bulanDariTanggal(today);
  const palingKiri = geserBulan(bulanIni, -(JUMLAH_BULAN_TREN - 1));
  const akhir = bulan < palingKiri ? bulan : bulanIni;
  return Array.from({ length: JUMLAH_BULAN_TREN }, (_, i) =>
    geserBulan(akhir, i - (JUMLAH_BULAN_TREN - 1)),
  );
}

// Rentang transaksi yang perlu diambil: jendela tren plus bulan sebelum
// bulan terpilih, buat pembanding.
export function rentangRekap(
  bulan: string,
  today: string,
): { start: string; end: string } {
  const jendela = jendelaTren(bulan, today);
  const sebelum = geserBulan(bulan, -1);
  const awal = sebelum < jendela[0] ? sebelum : jendela[0];
  const akhir = akhirBulan(jendela[jendela.length - 1]);
  return { start: awalBulan(awal), end: akhir < today ? akhir : today };
}

export function namaKategoriTx(c: NamaKategori | undefined): string {
  const satu = Array.isArray(c) ? c[0] : c;
  return satu?.name ?? 'Tanpa kategori';
}

// Lima kategori terbesar, sisanya jadi satu baris "Lainnya". Kategori asli
// yang namanya "Lainnya" ikut ke baris itu, jadi namanya gak dobel.
export function kelompokkanKategori(data: KategoriAmount[]): KategoriAmount[] {
  const urut = data
    .filter((d) => d.categoryName !== 'Lainnya')
    .sort((a, b) => b.amount - a.amount);
  const teratas = urut.slice(0, KATEGORI_TERATAS);
  const sisa = [
    ...urut.slice(KATEGORI_TERATAS),
    ...data.filter((d) => d.categoryName === 'Lainnya'),
  ].reduce((jumlah, d) => jumlah + d.amount, 0);

  return sisa > 0
    ? [...teratas, { categoryName: 'Lainnya', amount: sisa }]
    : teratas;
}

export function buildRecap(
  rows: RecapTx[],
  month: string,
  today: string,
): Recap {
  const current = month === bulanDariTanggal(today);
  const start = awalBulan(month);
  const akhir = akhirBulan(month);
  const end = current ? today : akhir;

  // Pembanding: tanggal yang sama di bulan sebelumnya, paling jauh hari
  // terakhirnya. Bulan yang sudah lewat dibandingkan sebulan penuh.
  const bulanSebelum = geserBulan(month, -1);
  const prevStart = awalBulan(bulanSebelum);
  const prevAkhir = akhirBulan(bulanSebelum);
  const prevSama = `${bulanSebelum}-${today.slice(8, 10)}`;
  const prevEnd = current && prevSama < prevAkhir ? prevSama : prevAkhir;

  const jendela = jendelaTren(month, today);
  const tren = new Map(
    jendela.map((m) => [m, { month: m, income: 0, expense: 0, net: 0 }]),
  );

  const jumlahHari = Number(akhir.slice(8, 10));
  const hariTerhitung = Number(end.slice(8, 10));
  const perHari = new Array<number>(jumlahHari).fill(0);
  const perKategori = new Map<string, number>();

  let income = 0;
  let expense = 0;
  let prevSamePeriodExpense = 0;
  let txCount = 0;

  for (const r of rows) {
    if (r.date > today) continue;
    const amount = Number(r.amount) || 0;
    const bulan = bulanDariTanggal(r.date);

    const titik = tren.get(bulan);
    if (titik) {
      titik[r.type] += amount;
      titik.net += r.type === 'income' ? amount : -amount;
    }

    if (r.type === 'expense' && r.date >= prevStart && r.date <= prevEnd) {
      prevSamePeriodExpense += amount;
    }

    if (bulan !== month) continue;
    txCount += 1;
    if (r.type === 'income') {
      income += amount;
      continue;
    }
    expense += amount;
    perHari[Number(r.date.slice(8, 10)) - 1] += amount;
    const nama = namaKategoriTx(r.categories);
    perKategori.set(nama, (perKategori.get(nama) ?? 0) + amount);
  }

  // Kalau ada dua hari yang sama besar, yang dipakai hari yang lebih dulu.
  let terbesar = -1;
  perHari.forEach((nilai, i) => {
    if (nilai > (terbesar < 0 ? 0 : perHari[terbesar])) terbesar = i;
  });

  return {
    month,
    start,
    end,
    current,
    txCount,
    summary: {
      income,
      expense,
      net: income - expense,
      prevStart,
      prevEnd,
      prevSamePeriodExpense,
      deltaExpense: expense - prevSamePeriodExpense,
      percentIncomeSpent:
        income > 0 ? Math.round((expense / income) * 100) : null,
    },
    daily: perHari.map((nilai, i) => ({
      day: i + 1,
      expense: i < hariTerhitung ? nilai : null,
    })),
    dailyAverage: expense / hariTerhitung,
    biggestDay:
      terbesar < 0
        ? null
        : {
            date: `${month}-${String(terbesar + 1).padStart(2, '0')}`,
            expense: perHari[terbesar],
          },
    byCategory: kelompokkanKategori(
      Array.from(perKategori, ([categoryName, amount]) => ({
        categoryName,
        amount,
      })),
    ),
    trend: Array.from(tren.values()),
  };
}
