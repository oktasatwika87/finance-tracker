// Bulatkan jarak garis bantu chart jadi angka enak: 1, 1,5, 2, 2,5, 3, 4, 5.
export function langkahNice(v: number): number {
  if (v <= 0) return 1;
  const exp = Math.floor(Math.log10(v));
  const dasar = Math.pow(10, exp);
  const n = v / dasar;
  const kandidat = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
  for (const k of kandidat) {
    if (n <= k + 1e-9) return k * dasar;
  }
  return 10 * dasar;
}

// Nilai paling atas sumbu kalau garis bantunya sebanyak `garis`.
export function puncakSumbu(maks: number, garis: number): number {
  return langkahNice(maks / garis) * garis;
}
