// Hitungan periode Analisis. Dipakai bareng oleh ringkasan buat Gemini dan
// kisi 30 hari di layar, jadi rentangnya gak mungkin beda.

export const HARI_PERIODE = 30;

/** Batas bawah transaksi supaya analisis punya cukup bahan. */
export const MIN_TX_FOR_INSIGHT = 8;

export type Periode = { start: string; end: string };

// Tambah/kurang hari pada string YYYY-MM-DD. Hitungnya pakai tengah malam
// UTC biar stabil lintas bulan (sehari sebelum 2026-03-01 = 2026-02-28).
export function shiftDays(iso: string, days: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d) + days * 86400 * 1000);
  return date.toISOString().slice(0, 10);
}

// Periode sekarang = 30 hari terakhir sampai hari ini. Periode sebelumnya =
// 30 hari persis sebelum itu, gak tumpang tindih.
export function getInsightPeriods(today: string): {
  current: Periode;
  prev: Periode;
} {
  const start = shiftDays(today, -(HARI_PERIODE - 1));
  const prevEnd = shiftDays(start, -1);
  return {
    current: { start, end: today },
    prev: { start: shiftDays(prevEnd, -(HARI_PERIODE - 1)), end: prevEnd },
  };
}

// 30 penanda hari, dari yang paling lama ke hari ini. true = ada transaksi.
export function tandaiHariAktif(dates: string[], start: string): boolean[] {
  const ada = new Set(dates);
  return Array.from({ length: HARI_PERIODE }, (_, i) =>
    ada.has(shiftDays(start, i)),
  );
}
