// Aturan riwayat analisis: kursor halaman dan gabung daftar. Fungsi murni.
import type { Insight } from '../types/index.ts';

/** Jumlah item per muat. */
export const BATAS_RIWAYAT = 10;
const BATAS_MAKS = 20;

export type HalamanRiwayat = {
  items: Insight[];
  /** Kursor buat muatan berikutnya. null kalau sudah habis. */
  nextBefore: string | null;
};

const POLA_WAKTU =
  /^([12]\d{3}-\d{2}-\d{2})T([01]\d|2[0-3]):[0-5]\d:[0-5]\d(\.\d{1,6})?(Z|[+-](0\d|1[0-4]):[0-5]\d)$/;

// Kursor dikirim balik apa adanya ke Postgres, gak lewat Date. Date cuma
// sampai milidetik, sedangkan created_at sampai mikrodetik, jadi item di
// batas halaman bisa keulang atau kelewat.
export function kursorValid(nilai: string): boolean {
  const cocok = POLA_WAKTU.exec(nilai);
  if (!cocok) return false;
  // Tanggal ngawur (30 Februari) digeser oleh Date, jadi ketahuan di sini.
  const hari = new Date(`${cocok[1]}T00:00:00Z`);
  return (
    !Number.isNaN(hari.getTime()) &&
    hari.toISOString().slice(0, 10) === cocok[1]
  );
}

/** Baca ?limit=. null kalau isinya bukan bilangan bulat positif. */
export function bacaBatas(nilai: string | null): number | null {
  if (nilai === null) return BATAS_RIWAYAT;
  if (!/^\d{1,6}$/.test(nilai)) return null;
  const n = Number(nilai);
  return n < 1 ? null : Math.min(n, BATAS_MAKS);
}

// Query selalu minta satu baris lebih. Kalau barisnya memang ada, berarti
// masih ada halaman berikutnya.
export function potongHalaman(rows: Insight[], batas: number): HalamanRiwayat {
  const items = rows.slice(0, batas);
  return {
    items,
    nextBefore: rows.length > batas ? items[items.length - 1].created_at : null,
  };
}

/** Tambah ke daftar tanpa dobel. Urutan yang sudah ada gak berubah. */
export function tambahTanpaDobel<T extends { id: string }>(
  lama: T[],
  baru: T[],
): T[] {
  const ada = new Set(lama.map((x) => x.id));
  return [...lama, ...baru.filter((x) => !ada.has(x.id))];
}

// Data server datang lagi (misalnya habis tambah transaksi) padahal
// pengguna sudah memuat lebih banyak. Yang sudah dimuat tetap dipakai.
export function segarkanRiwayat<T extends Insight>(
  server: { items: T[]; nextBefore: string | null },
  layar: { items: T[]; nextBefore: string | null },
  terakhirId: string | undefined,
): { items: T[]; nextBefore: string | null } {
  const diLayar = new Map(layar.items.map((x) => [x.id, x]));
  const depan = server.items.map((x) => diLayar.get(x.id) ?? x);
  const items = tambahTanpaDobel(depan, layar.items).filter(
    (x) => x.id !== terakhirId,
  );
  return {
    items,
    nextBefore:
      items.length > server.items.length ? layar.nextBefore : server.nextBefore,
  };
}
