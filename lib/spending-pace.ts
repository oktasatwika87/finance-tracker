// SpendingPaceCard butuh dua garis kumulatif: bulan ini & bulan lalu,
// di-snap ke tanggal yang sama supaya pembanding di header masuk akal.
//
// Aturan:
// - Tanggal diperlakukan sebagai tanggal kalender (string YYYY-MM-DD).
//   `today` datang dari getToday() di server.
// - Transaksi setelah hari ini diabaikan, konsisten dengan guard insight.
// - current = kumulatif expense BULAN INI saja, mulai 0 di tanggal 1,
//   null setelah hari ini.
// - previous = kumulatif expense BULAN LALU saja di tanggal yang sama,
//   null kalau bulan lalu gak punya tanggal itu (mis. Feb utk day 30/31).
//
// Pembanding header pakai "clamp": kalau bulan lalu lebih pendek,
// pakai tanggal terakhirnya. Ini cuma untuk teks, bukan chart.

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

export type SpendingPace = {
  points: SpendingPoint[];
  // Bulan & tahun bulan lalu, buat label "dibanding 1-7 Sep".
  prevYear: number;
  prevMonth: number; // 1-12
  daysPrev: number;
  // Total expense sebulan penuh bulan lalu. 0 = bulan lalu kosong.
  prevMonthTotal: number;
};

export type SpendingComparison = {
  current: number; // T
  previous: number; // L
  matchedDay: number; // tanggal bulan lalu yang dipakai buat L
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

// Jumlah expense per tanggal (1..31) untuk satu bulan, cuma s.d. today.
function dailyTotals(
  txs: SpendingTx[],
  year: number,
  month: number,
  today: string
): number[] {
  const prefix = `${year}-${String(month).padStart(2, '0')}-`;
  const daily = new Array<number>(32).fill(0);
  for (const t of txs) {
    if (t.type !== 'expense') continue;
    if (!t.date.startsWith(prefix)) continue;
    if (t.date > today) continue;
    const d = Number(t.date.slice(8, 10));
    if (d >= 1 && d <= 31) daily[d] += t.amount;
  }
  return daily;
}

// Bangun deret harian { day, date, current, previous }.
//
// txs: transaksi beberapa bulan terakhir, boleh campur bulan lain;
// di sini dipisah per bulan. Gak import Supabase biar pure & gampang dites.
export function buildSpendingPace(txs: SpendingTx[], today: string): SpendingPace {
  const { y: ty, m: tm, d: todayDay } = parseYmd(today);
  const daysThis = daysInMonth(ty, tm);

  // Bulan lalu: mundur satu bulan, year-wrap kalau perlu.
  const prevYear = tm === 1 ? ty - 1 : ty;
  const prevMonth = tm === 1 ? 12 : tm - 1;
  const daysPrev = daysInMonth(prevYear, prevMonth);

  const thisDaily = dailyTotals(txs, ty, tm, today);
  const prevDaily = dailyTotals(txs, prevYear, prevMonth, today);

  const points: SpendingPoint[] = [];
  let cumThis = 0;
  let cumPrev = 0;
  for (let day = 1; day <= daysThis; day++) {
    cumThis += thisDaily[day];
    if (day <= daysPrev) cumPrev += prevDaily[day];
    points.push({
      day,
      date: formatYmd(ty, tm, day),
      current: day > todayDay ? null : cumThis,
      previous: day > daysPrev ? null : cumPrev,
    });
  }

  let prevMonthTotal = 0;
  for (let day = 1; day <= daysPrev; day++) prevMonthTotal += prevDaily[day];

  return { points, prevYear, prevMonth, daysPrev, prevMonthTotal };
}

// T = bulan ini s.d. `day`, L = bulan lalu s.d. tanggal yang sama
// (paling jauh hari terakhir bulan lalu).
export function getSpendingComparison(
  pace: SpendingPace,
  day: number
): SpendingComparison {
  const current = pace.points[day - 1]?.current ?? 0;
  const matchedDay = Math.min(day, pace.daysPrev);
  const previous = pace.points[matchedDay - 1]?.previous ?? 0;
  return { current, previous, matchedDay };
}
