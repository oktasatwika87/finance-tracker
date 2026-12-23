// Semua format uang dan tanggal yang tampil di layar ada di sini.

// Rupiah tanpa desimal, format id-ID. Nol jadi "Rp 0", tanpa tanda plus.
// Opsinya dipakai juga oleh angka yang berputar, biar bentuknya sama.
export const OPSI_RUPIAH = {
  style: 'currency',
  currency: 'IDR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
} as const;

const RUPIAH = new Intl.NumberFormat('id-ID', OPSI_RUPIAH);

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

// Tanggal buat label chart dan catatan: "12 Sep".
const HARI_BULAN = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
});

export function formatTanggalPendek(iso: string): string {
  return HARI_BULAN.format(new Date(`${iso}T00:00:00Z`));
}

// Tanggal plus tahun buat akhir rentang: "17 Okt 2026".
const HARI_BULAN_TAHUN = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

export function formatTanggalPendekTahun(iso: string): string {
  return HARI_BULAN_TAHUN.format(new Date(`${iso}T00:00:00Z`));
}

// Cuma nama bulan: "Sep".
const BULAN = new Intl.DateTimeFormat('id-ID', {
  month: 'short',
  timeZone: 'UTC',
});

export function formatBulan(iso: string): string {
  return BULAN.format(new Date(`${iso}T00:00:00Z`));
}

// Nama bulan panjang: "September".
const BULAN_PANJANG = new Intl.DateTimeFormat('id-ID', {
  month: 'long',
  timeZone: 'UTC',
});

export function formatBulanPanjang(iso: string): string {
  return BULAN_PANJANG.format(new Date(`${iso}T00:00:00Z`));
}

// Tanggal panjang buat header halaman: "Sabtu, 17 Okt 2026".
const TANGGAL_PANJANG = new Intl.DateTimeFormat('id-ID', {
  weekday: 'long',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

export function formatTanggalPanjang(iso: string): string {
  return TANGGAL_PANJANG.format(new Date(`${iso}T00:00:00Z`));
}

// Hari sebuah analisis dibuat: "Jumat, 9 Okt", plus tahun kalau sudah lewat
// tahun. Zona dikirim pemanggil, jadi hasilnya sama di server dan client.
export function formatHariDibuat(
  iso: string,
  zona: string,
  tahunIni: string,
): string {
  const tanggal = new Intl.DateTimeFormat('en-CA', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone: zona,
  }).format(new Date(iso));
  return tanggal.startsWith(tahunIni)
    ? formatDay(tanggal)
    : formatTanggalPanjang(tanggal);
}

// Periode analisis, mis. "17 Sep - 16 Okt". Bulannya selalu ditulis dua-duanya.
export function formatPeriode(
  start: string | null | undefined,
  end: string | null | undefined,
): string | undefined {
  if (!start || !end) return undefined;
  return `${formatTanggalPendek(start)} – ${formatTanggalPendek(end)}`;
}

// Rentang tanggal buat header dan ringkasan, mis. "1-17 Okt" dan
// "1-17 Okt 2026". Pemisah pakai en dash, sama seperti desain.
export function formatRentang(start: string, end: string): string {
  if (start === end) return formatTanggalPendek(end);
  const s = new Date(`${start}T00:00:00Z`);
  const e = new Date(`${end}T00:00:00Z`);
  if (bulanSama(s, e)) {
    return `${s.getUTCDate()}–${formatTanggalPendek(end)}`;
  }
  return `${formatTanggalPendek(start)}–${formatTanggalPendek(end)}`;
}

export function formatRentangTahun(start: string, end: string): string {
  if (start === end) return formatTanggalPendekTahun(end);
  const s = new Date(`${start}T00:00:00Z`);
  const e = new Date(`${end}T00:00:00Z`);
  if (bulanSama(s, e)) {
    return `${s.getUTCDate()}–${formatTanggalPendek(end)} ${e.getUTCFullYear()}`;
  }
  return `${formatTanggalPendek(start)}–${formatTanggalPendekTahun(end)}`;
}

function bulanSama(a: Date, b: Date): boolean {
  return (
    a.getUTCFullYear() === b.getUTCFullYear() &&
    a.getUTCMonth() === b.getUTCMonth()
  );
}

// Bulan dan tahun, mis. "Okt 2026" dan "Oktober 2026".
export function formatBulanTahun(bulan: string): string {
  return `${formatBulan(`${bulan}-01`)} ${bulan.slice(0, 4)}`;
}

export function formatBulanTahunPanjang(bulan: string): string {
  return `${formatBulanPanjang(`${bulan}-01`)} ${bulan.slice(0, 4)}`;
}

// Jam transaksi, mis. "19.10". Dipakai di server saja, biar render client
// pertama sama persis dengan server. Zona waktu dikirim pemanggil.
export function formatJam(iso: string, zona: string): string {
  const fmt = new Intl.DateTimeFormat('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: zona,
  });
  return fmt.format(new Date(iso));
}

// Angka ringkas buat label sumbu chart: 4.500.000 jadi "4,5 jt".
const RINGKAS = new Intl.NumberFormat('id-ID', {
  notation: 'compact',
  maximumFractionDigits: 1,
});

export function formatRupiahRingkas(n: number): string {
  return RINGKAS.format(Math.round(Number(n) || 0));
}

const RELATIF = new Intl.RelativeTimeFormat('id-ID', { numeric: 'auto' });

// "3 jam lalu", "kemarin". Jam sekarang dikirim pemanggil, soalnya di
// client baru boleh dibaca setelah mount.
export function formatRelatif(iso: string, sekarang: number): string {
  const selisih = new Date(iso).getTime() - sekarang;
  const detik = Math.abs(selisih) / 1000;

  // Pilih satuan terbesar yang masih >= 1.
  if (detik < 60) return 'baru saja';
  if (detik < 3600) return RELATIF.format(Math.round(selisih / 60000), 'minute');
  if (detik < 86400) return RELATIF.format(Math.round(selisih / 3600000), 'hour');
  if (detik < 86400 * 30) {
    return RELATIF.format(Math.round(selisih / 86400000), 'day');
  }
  if (detik < 86400 * 365) {
    return RELATIF.format(Math.round(selisih / (86400000 * 30)), 'month');
  }
  return RELATIF.format(Math.round(selisih / (86400000 * 365)), 'year');
}
