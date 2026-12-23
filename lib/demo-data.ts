// Data contoh buat mode demo. Murni dan hasilnya selalu sama untuk tanggal
// yang sama, jadi gampang dites. Impornya pakai akhiran .ts biar bisa dibaca
// node --test.
import { bulanDariTanggal, geserBulan } from './transaction-range.ts';

export type DemoTransaction = {
  amount: number;
  type: 'income' | 'expense';
  categoryName: string;
  note: string;
  date: string;
  /** Menit sejak tengah malam, buat jam yang tampil di daftar. */
  menit: number;
};

export type DemoBudget = {
  /** null artinya anggaran total. */
  categoryName: string | null;
  monthlyLimit: number;
};

const JUMLAH_HARI = 60;

export const DEMO_BUDGETS: DemoBudget[] = [
  { categoryName: 'Makanan', monthlyLimit: 2_500_000 },
  { categoryName: 'Transportasi', monthlyLimit: 700_000 },
  { categoryName: 'Hiburan', monthlyLimit: 150_000 },
  { categoryName: null, monthlyLimit: 5_500_000 },
];

const MAKAN_SIANG = ['Makan siang', 'Nasi padang', 'Warteg', 'Soto ayam'];
const MAKAN_MALAM = ['Makan malam', 'Pecel lele', 'Sate ayam', 'Nasi goreng'];
const KOPI = ['Kopi susu', 'Es kopi', 'Kopi sama roti'];
const BELANJA = ['Belanja bulanan', 'Sabun sama sampo', 'Kaos', 'Isi kulkas'];
const HIBURAN = ['Nonton', 'Main badminton', 'Karaoke'];
const KESEHATAN = ['Obat flu', 'Vitamin', 'Periksa gigi'];

// Seed dari tanggal, pakai FNV-1a.
function seedDari(teks: string): number {
  let h = 2166136261;
  for (let i = 0; i < teks.length; i++) {
    h = Math.imul(h ^ teks.charCodeAt(i), 16777619);
  }
  return h >>> 0;
}

// mulberry32, angka acak yang bisa diulang dari seed yang sama.
function buatAcak(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function geserHari(iso: string, selisih: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + selisih);
  return d.toISOString().slice(0, 10);
}

// Transaksi 60 hari terakhir sampai today, urut dari yang paling lama.
export function buildDemoTransactions(today: string): DemoTransaction[] {
  const acak = buatAcak(seedDari(today));
  const bulat = (dari: number, sampai: number) =>
    dari + Math.floor(acak() * (sampai - dari + 1));
  const nominal = (dari: number, sampai: number) =>
    bulat(dari / 500, sampai / 500) * 500;
  const pilih = <T>(daftar: T[]): T => daftar[bulat(0, daftar.length - 1)];
  const ambil = <T>(daftar: T[], jumlah: number): T[] => {
    const sisa = [...daftar];
    return Array.from(
      { length: Math.min(jumlah, sisa.length) },
      () => sisa.splice(bulat(0, sisa.length - 1), 1)[0],
    );
  };

  const hari = Array.from({ length: JUMLAH_HARI }, (_, i) =>
    geserHari(today, i - JUMLAH_HARI + 1),
  );
  const perHari = new Map<string, DemoTransaction[]>(hari.map((h) => [h, []]));

  // Tanggal di luar rentang dilewat.
  const catat = (
    date: string,
    categoryName: string,
    note: string,
    amount: number,
    jam: number,
    type: DemoTransaction['type'] = 'expense',
  ) => {
    perHari.get(date)?.push({
      amount,
      type,
      categoryName,
      note,
      date,
      menit: jam * 60 + bulat(0, 59),
    });
  };

  const bulanIni = bulanDariTanggal(today);

  for (const selisih of [-2, -1, 0]) {
    const bulan = geserBulan(bulanIni, selisih);
    catat(`${bulan}-01`, 'Gaji', 'Gaji bulanan', 6_500_000, 6, 'income');
    if (selisih === -1) {
      catat(`${bulan}-15`, 'Bonus', 'Bonus proyek', 750_000, 9, 'income');
    }

    catat(`${bulan}-05`, 'Tagihan', 'Token listrik', 150_000, 20);
    catat(`${bulan}-10`, 'Tagihan', 'Internet rumah', 300_000, 10);
    catat(`${bulan}-20`, 'Tagihan', 'Pulsa', 50_000, 11);

    const tanggal = (dari: number, sampai: number) =>
      `${bulan}-${String(bulat(dari, sampai)).padStart(2, '0')}`;
    catat(tanggal(2, 13), 'Hiburan', pilih(HIBURAN), nominal(50_000, 150_000), 20);
    catat(tanggal(16, 28), 'Hiburan', pilih(HIBURAN), nominal(50_000, 150_000), 21);
    catat(tanggal(3, 25), 'Kesehatan', pilih(KESEHATAN), nominal(35_000, 90_000), 16);
  }

  // Per potongan 7 hari: ojek cuma di hari kerja, belanja bebas.
  for (let i = 0; i < hari.length; i += 7) {
    const minggu = hari.slice(i, i + 7);
    const hariKerja = minggu.filter((h) => {
      const ke = new Date(`${h}T00:00:00Z`).getUTCDay();
      return ke >= 1 && ke <= 5;
    });
    for (const h of ambil(hariKerja, bulat(4, 5))) {
      catat(h, 'Transportasi', 'Ojek ke kantor', nominal(15_000, 25_000), 7);
    }
    for (const h of ambil(minggu, bulat(1, 2))) {
      catat(h, 'Belanja', pilih(BELANJA), nominal(75_000, 200_000), 17);
    }
  }

  hari.forEach((h, i) => {
    if (i % 6 === 2) catat(h, 'Transportasi', 'Bensin motor', 40_000, 18);

    // Dua atau tiga kali jajan, lebih sering dua. Yang dilewat acak.
    const lewat = acak() < 0.2 ? -1 : bulat(0, 2);
    if (lewat !== 0) {
      catat(h, 'Makanan', pilih(KOPI), nominal(18_000, 25_000), 8);
    }
    if (lewat !== 1) {
      catat(h, 'Makanan', pilih(MAKAN_SIANG), nominal(30_000, 45_000), 12);
    }
    if (lewat !== 2) {
      catat(h, 'Makanan', pilih(MAKAN_MALAM), nominal(35_000, 60_000), 19);
    }
  });

  return hari.flatMap((h) =>
    (perHari.get(h) ?? []).sort((a, b) => a.menit - b.menit),
  );
}
