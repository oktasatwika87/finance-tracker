// Rentang waktu untuk halaman Transaksi. Tanggal dibaca sebagai kalender
// UTC, sama seperti tanggal lain di lib/format.ts.

export type ModeRentang = 'bulan' | 'rentang';

export type Rentang = {
  mode: ModeRentang;
  /** Bulan acuan navigasi, format YYYY-MM. */
  bulan: string;
  /** Awal rentang, format YYYY-MM-DD. */
  start: string;
  /** Akhir rentang buat label, format YYYY-MM-DD. Tidak lewat dari hari ini. */
  end: string;
  /** Akhir rentang buat query. Boleh lewat dari hari ini. */
  batas: string;
};

const POLA_BULAN = /^\d{4}-(0[1-9]|1[0-2])$/;
const POLA_TANGGAL = /^\d{4}-\d{2}-\d{2}$/;

export function bulanDariTanggal(iso: string): string {
  return iso.slice(0, 7);
}

export function awalBulan(bulan: string): string {
  return `${bulan}-01`;
}

export function akhirBulan(bulan: string): string {
  const [tahun, bulanKe] = bulan.split('-').map(Number);
  const hari = new Date(Date.UTC(tahun, bulanKe, 0)).getUTCDate();
  return `${bulan}-${String(hari).padStart(2, '0')}`;
}

export function geserBulan(bulan: string, selisih: number): string {
  const [tahun, bulanKe] = bulan.split('-').map(Number);
  const total = tahun * 12 + (bulanKe - 1) + selisih;
  const tahunBaru = Math.floor(total / 12);
  const bulanBaru = (((total % 12) + 12) % 12) + 1;
  return `${tahunBaru}-${String(bulanBaru).padStart(2, '0')}`;
}

// Tautan halaman Transaksi untuk satu bulan.
export function urlBulan(bulan: string): string {
  return `/transactions?month=${bulan}`;
}

// Tautan halaman Transaksi untuk rentang tanggal bebas.
export function urlRentang(from: string, to: string): string {
  return `/transactions?from=${from}&to=${to}`;
}

function tanggalValid(iso: string): boolean {
  if (!POLA_TANGGAL.test(iso)) return false;
  const d = new Date(`${iso}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === iso;
}

// Rentang dari searchParams. Format salah, urutan ngaco, atau bulan yang
// belum datang jatuh ke default: bulan berjalan.
//
// Transaksi bertanggal besok tetap harus kelihatan di daftar, kalau nggak
// jadi gak bisa diubah atau dihapus. Makanya batas query dipisah dari end.
export function parseRentang(
  params: { month?: string; from?: string; to?: string },
  today: string,
): Rentang {
  const bulanIni = bulanDariTanggal(today);

  const dari = params.from;
  const ke = params.to;
  if (
    dari &&
    ke &&
    tanggalValid(dari) &&
    tanggalValid(ke) &&
    dari <= ke &&
    dari <= today
  ) {
    return {
      mode: 'rentang',
      bulan: bulanDariTanggal(dari),
      start: dari,
      end: ke < today ? ke : today,
      batas: ke,
    };
  }

  const bulan =
    params.month && POLA_BULAN.test(params.month) && params.month <= bulanIni
      ? params.month
      : bulanIni;
  const akhir = akhirBulan(bulan);

  return {
    mode: 'bulan',
    bulan,
    start: awalBulan(bulan),
    end: akhir < today ? akhir : today,
    batas: akhir,
  };
}
