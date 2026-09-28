// SpendingPaceCard butuh dua garis kumulatif: bulan ini & bulan lalu,
// di-snap ke tanggal yang sama supaya delta di header masuk akal.
//
// Aturan:
// - Hari ini (APP_TIMEZONE) adalah batas atas: transaksi setelahnya
//   diabaikan, konsisten dengan guard insight.
// - current = kumulatif expense bulan ini per tanggal 1..daysInMonth,
//   null setelah hari ini.
// - previous = kumulatif expense bulan lalu di tanggal yang sama,
//   null kalau bulan lalu gak punya tanggal itu (mis. Feb utk day 30/31).
//
// Header delta memakai logika "clamp": kalau bulan lalu lebih pendek,
// pakai tanggal terakhirnya. Ini hanya untuk teks delta, BUKAN untuk
// chart (di chart titik setelahnya tetap null).

import { getTimezone } from './date';

export type SpendingTx = {
  amount: number;
  type: 'income' | 'expense';
  date: string; // YYYY-MM-DD
};

export type SpendingPoint = {
  day: number;
  date: string; // YYYY-MM-DD
  current: number | null;
  previous: number | null;
};

function parseYmd(s: string): { y: number; m: number; d: number } {
  const [y, m, d] = s.split('-').map(Number);
  return { y, m, d };
}

function formatYmd(y: number, m: number, d: number): string {
  return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

// Hari terakhir bulan tertentu. Pakai Date UTC biar stabil lintas DST.
function daysInMonth(year: number, month1to12: number): number {
  return new Date(Date.UTC(year, month1to12, 0)).getUTCDate();
}

function compareYmd(a: string, b: string): number {
  // YYYY-MM-DD banding lexicographic aman karena format ISO.
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
}

// Bangun deret harian { day, date, current, previous }.
//
// txs: transaksi 60+ hari terakhir (cukup bulan ini + bulan lalu),
// di-filter dari sisi pemanggil. Di sini gak import Supabase biar pure
// & gampang dites.
export function buildSpendingPace(
  txs: SpendingTx[],
  today: string,
  tz: string = getTimezone()
): SpendingPoint[] {
  // Anchor hari ini di timezone aplikasi (bukan UTC). today sudah
  // string YYYY-MM-DD hasil helper getToday().
  void tz;
  const { y: ty, m: tm, d: todayDay } = parseYmd(today);

  // Bulan ini.
  const daysThis = daysInMonth(ty, tm);

  // Bulan lalu: mundur satu bulan, year-wrap kalau perlu.
  let prevY = ty;
  let prevM = tm - 1;
  if (prevM < 1) {
    prevM = 12;
    prevY -= 1;
  }
  const daysPrev = daysInMonth(prevY, prevM);

  // Hanya expense, hanya yg tanggalnya valid (di bulan ini atau bulan lalu),
  // dan tidak melebihi hari ini.
  const inRange = (date: string): boolean => {
    if (compareYmd(date, today) > 0) return false;
    const { y, m, d } = parseYmd(date);
    // bulan ini
    if (y === ty && m === tm && d >= 1 && d <= daysThis) return true;
    // bulan lalu
    if (y === prevY && m === prevM && d >= 1 && d <= daysPrev) return true;
    return false;
  };

  const filtered = txs.filter(
    (t) => t.type === 'expense' && inRange(t.date)
  );

  // Bangun cumulative per hari.
  const cumCurrent = (day: number): number => {
    const cutoff = formatYmd(ty, tm, day);
    let sum = 0;
    for (const t of filtered) {
      if (t.date <= cutoff) sum += t.amount;
    }
    return sum;
  };
  const cumPrevious = (day: number): number => {
    // Day > daysPrev → gak ada tanggal di bulan lalu, return 0 (tidak dipake).
    if (day > daysPrev) return 0;
    const cutoff = formatYmd(prevY, prevM, day);
    let sum = 0;
    for (const t of filtered) {
      if (t.date <= cutoff) sum += t.amount;
    }
    return sum;
  };

  const points: SpendingPoint[] = [];
  for (let day = 1; day <= daysThis; day++) {
    const isAfterToday = day > todayDay;
    points.push({
      day,
      date: formatYmd(ty, tm, day),
      current: isAfterToday ? null : cumCurrent(day),
      previous: day > daysPrev ? null : cumPrevious(day),
    });
  }
  return points;
}

// Clamp helper untuk delta header: kalau bulan lalu lebih pendek dari
// hari ini, pakai tanggal terakhir bulan lalu sebagai pembanding.
// Return: { currentCumulative, previousCumulativeAtSameDay }.
export function getSpendingDelta(
  points: SpendingPoint[],
  today: string
): { current: number; previous: number; matchedDay: number } {
  const { d: todayDay } = parseYmd(today);
  const todayPoint = points.find((p) => p.day === todayDay);
  const current = todayPoint?.current ?? 0;

  // Cari previous non-null terakhir ≤ hari ini.
  let previous = 0;
  let matchedDay = 0;
  for (let i = todayDay - 1; i >= 1; i--) {
    const p = points[i - 1];
    if (p && p.previous != null) {
      previous = p.previous;
      matchedDay = i;
      break;
    }
  }

  // Kalau gak ketemu sama sekali (bulan lalu kosong total), matchedDay tetap 0.
  return { current, previous, matchedDay };
}
