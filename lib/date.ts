export function getTimezone(): string {
  return process.env.APP_TIMEZONE ?? 'Asia/Jakarta';
}

// Tanggal hari ini (YYYY-MM-DD) di APP_TIMEZONE. Jangan pakai
// toISOString() buat ini: hasilnya tanggal UTC, jadi jam 00:00-07:00 WIB
// masih kebaca tanggal kemarin.
export function getToday(tz?: string): string {
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: tz ?? getTimezone(),
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  const parts = fmt.formatToParts(new Date());
  const y = parts.find((p) => p.type === 'year')!.value;
  const m = parts.find((p) => p.type === 'month')!.value;
  const d = parts.find((p) => p.type === 'day')!.value;
  return `${y}-${m}-${d}`;
}

// Ambil year & month (1-12) dari `date` sesuai timezone aplikasi,
// supaya query 'bulan ini' konsisten walau server ada di TZ lain.
function yearMonthInTz(date: Date, tz: string): { year: number; month: number } {
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: tz,
    year: 'numeric',
    month: '2-digit',
  });
  const parts = fmt.formatToParts(date);
  return {
    year: Number(parts.find((p) => p.type === 'year')!.value),
    month: Number(parts.find((p) => p.type === 'month')!.value),
  };
}

// Hitung start & end (YYYY-MM-DD) dari bulan tertentu relatif bulan
// sekarang di APP_TIMEZONE. monthsAgo=0 → bulan ini, 1 → bulan lalu, dll.
export function getMonthRange(monthsAgo: number = 0): { start: string; end: string } {
  const tz = getTimezone();
  const { year, month } = yearMonthInTz(new Date(), tz);

  let targetMonth = month - monthsAgo;
  let targetYear = year;
  while (targetMonth <= 0) {
    targetMonth += 12;
    targetYear -= 1;
  }

  const mm = String(targetMonth).padStart(2, '0');
  const start = `${targetYear}-${mm}-01`;
  // Day 0 dari bulan berikutnya = hari terakhir bulan target.
  const lastDay = new Date(Date.UTC(targetYear, targetMonth, 0)).getUTCDate();
  const end = `${targetYear}-${mm}-${String(lastDay).padStart(2, '0')}`;

  return { start, end };
}

// Batas hari ini (00:00:00 sampai 24:00:00) di APP_TIMEZONE,
// dikembalikan sebagai ISO string UTC supaya gampang dipake ke
// filter Supabase (created_at gte/lt).
export function getTodayRangeInTz(tz?: string): { startIso: string; endIso: string } {
  const zone = tz ?? getTimezone();

  const ymdFmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: zone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  const parts = ymdFmt.formatToParts(new Date());
  const y = parts.find((p) => p.type === 'year')!.value;
  const m = parts.find((p) => p.type === 'month')!.value;
  const d = parts.find((p) => p.type === 'day')!.value;
  const ymd = `${y}-${m}-${d}`;

  // longOffset => "GMT+07:00" atau "GMT" untuk UTC.
  const offsetFmt = new Intl.DateTimeFormat('en-US', {
    timeZone: zone,
    timeZoneName: 'longOffset',
  });
  const offsetParts = offsetFmt.formatToParts(new Date());
  const offset = offsetParts.find((p) => p.type === 'timeZoneName')?.value.replace(/^GMT/, '') ?? '+00:00';

  const start = new Date(`${ymd}T00:00:00${offset}`);
  const end = new Date(start.getTime() + 86400 * 1000);
  return { startIso: start.toISOString(), endIso: end.toISOString() };
}

// n bulan terakhir termasuk bulan ini, urut dari paling lama ke paling baru.
// Pakai Intl.DateTimeFormat('id-ID') supaya label singkat kayak 'Sep', 'Okt'.
export function getLastNMonths(n: number): { key: string; label: string; start: string; end: string }[] {
  const tz = getTimezone();
  const { year: baseYear, month: baseMonth } = yearMonthInTz(new Date(), tz);
  const labelFmt = new Intl.DateTimeFormat('id-ID', {
    month: 'short',
    timeZone: tz,
  });

  const months: { key: string; label: string; start: string; end: string }[] = [];
  for (let i = n - 1; i >= 0; i--) {
    let m = baseMonth - i;
    let y = baseYear;
    while (m <= 0) {
      m += 12;
      y -= 1;
    }

    const mm = String(m).padStart(2, '0');
    const start = `${y}-${mm}-01`;
    const lastDay = new Date(Date.UTC(y, m, 0)).getUTCDate();
    const end = `${y}-${mm}-${String(lastDay).padStart(2, '0')}`;

    // Mid-month UTC supaya aman dari DST edge-case ketika di-format di TZ.
    const labelDate = new Date(Date.UTC(y, m - 1, 15));
    const label = labelFmt.format(labelDate);
    const key = `${y}-${mm}`;

    months.push({ key, label, start, end });
  }
  return months;
}
