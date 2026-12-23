// Penyusun isi file CSV. Murni, tanpa Supabase.

export type NilaiCsv = string | number | null;

// Penanda UTF-8 di awal file, biar Excel gak salah baca huruf.
const BOM = '\uFEFF';

// Teks yang diawali tanda ini dibaca Excel dan Google Sheets sebagai rumus.
const AWALAN_RUMUS = /^[=+\-@\t\r]/;

function tulisNilai(nilai: NilaiCsv): string {
  if (nilai === null) return '';
  // Angka gak mungkin berisi rumus, jadi minus-nya dibiarkan.
  if (typeof nilai === 'number') return String(nilai);
  const aman = AWALAN_RUMUS.test(nilai) ? `'${nilai}` : nilai;
  return /[;"\r\n]/.test(aman) ? `"${aman.replaceAll('"', '""')}"` : aman;
}

// Pemisahnya titik koma karena Excel berbahasa Indonesia memakai koma
// buat desimal.
export function toCsv(header: string[], rows: NilaiCsv[][]): string {
  const baris = [header, ...rows].map((r) => r.map(tulisNilai).join(';'));
  return `${BOM}${baris.join('\r\n')}\r\n`;
}
