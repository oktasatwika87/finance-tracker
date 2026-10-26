// Format angka dan tanggal untuk komponen baru. Formatter lama di kartu
// dashboard dan daftar transaksi dibiarkan dulu supaya tampilan yang sudah
// jadi tidak berubah diam-diam.

// Rupiah tanpa desimal, format id-ID. Nol jadi "Rp 0", tanpa tanda plus.
const RUPIAH = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

export function formatRupiah(n: number): string {
  return RUPIAH.format(Math.round(Number(n) || 0));
}

// Angka polos untuk isi field nominal (tanpa "Rp").
const ANGKA = new Intl.NumberFormat('id-ID');

export function formatAngka(n: number): string {
  return ANGKA.format(Math.round(Number(n) || 0));
}

// Tanggal dibaca sebagai tanggal kalender UTC, bukan jam perangkat, supaya
// labelnya sama di semua zona waktu. "2026-10-14" jadi "Rabu, 14 Okt".
const HARI = new Intl.DateTimeFormat('id-ID', {
  weekday: 'long',
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
});

export function formatDay(iso: string): string {
  return HARI.format(new Date(`${iso}T00:00:00Z`));
}

// Geser tanggal kalender satu hari. "2026-10-01" mundur jadi "2026-09-30".
export function shiftDay(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
