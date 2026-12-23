// Test untuk lib/recap.ts.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildRecap,
  bulanRekapValid,
  jendelaTren,
  kelompokkanKategori,
  rentangRekap,
} from '../lib/recap.ts';

const HARI_INI = '2026-10-17';

const keluar = (date, amount, name = 'Makanan') => ({
  type: 'expense',
  date,
  amount,
  categories: name ? { name } : null,
});
const masuk = (date, amount) => ({
  type: 'income',
  date,
  amount,
  categories: { name: 'Gaji' },
});

describe('buildRecap bulan berjalan', () => {
  const rekap = buildRecap(
    [
      masuk('2026-10-01', 8000),
      keluar('2026-10-01', 300),
      keluar('2026-10-03', 1000),
      keluar('2026-10-03', 200, 'Transportasi'),
      keluar('2026-10-17', 200),
      keluar('2026-10-18', 9999),
      keluar('2026-09-17', 1500),
      keluar('2026-09-18', 700),
      masuk('2026-09-01', 5000),
    ],
    '2026-10',
    HARI_INI,
  );

  test('ringkasan berhenti di hari ini', () => {
    assert.equal(rekap.current, true);
    assert.equal(rekap.start, '2026-10-01');
    assert.equal(rekap.end, HARI_INI);
    assert.equal(rekap.txCount, 5);
    assert.deepEqual(rekap.summary, {
      income: 8000,
      expense: 1700,
      net: 6300,
      prevStart: '2026-09-01',
      prevEnd: '2026-09-17',
      prevSamePeriodExpense: 1500,
      deltaExpense: 200,
      percentIncomeSpent: 21,
    });
  });

  test('per hari: setelah hari ini null, rata-rata dibagi 17', () => {
    assert.equal(rekap.daily.length, 31);
    assert.equal(rekap.daily[2].expense, 1200);
    assert.equal(rekap.daily[3].expense, 0);
    assert.equal(rekap.daily[16].expense, 200);
    assert.equal(rekap.daily[17].expense, null);
    assert.equal(rekap.dailyAverage, 100);
    assert.deepEqual(rekap.biggestDay, { date: '2026-10-03', expense: 1200 });
  });

  test('tren: enam bulan sampai bulan ini', () => {
    assert.deepEqual(
      rekap.trend.map((t) => t.month),
      ['2026-05', '2026-06', '2026-07', '2026-08', '2026-09', '2026-10'],
    );
    assert.deepEqual(rekap.trend[4], {
      month: '2026-09',
      income: 5000,
      expense: 2200,
      net: 2800,
    });
    assert.equal(rekap.trend[5].expense, 1700);
  });
});

describe('buildRecap bulan lampau', () => {
  test('dihitung dan dibandingkan sebulan penuh', () => {
    const rekap = buildRecap(
      [
        keluar('2026-09-30', 3000),
        keluar('2026-08-01', 100),
        keluar('2026-08-31', 400),
      ],
      '2026-09',
      HARI_INI,
    );
    assert.equal(rekap.current, false);
    assert.equal(rekap.end, '2026-09-30');
    assert.equal(rekap.dailyAverage, 100);
    assert.equal(rekap.daily.length, 30);
    assert.equal(rekap.daily[29].expense, 3000);
    assert.equal(rekap.summary.prevEnd, '2026-08-31');
    assert.equal(rekap.summary.deltaExpense, 2500);
  });

  test('Februari', () => {
    const rekap = buildRecap([keluar('2026-02-28', 2800)], '2026-02', HARI_INI);
    assert.equal(rekap.daily.length, 28);
    assert.equal(rekap.dailyAverage, 100);
    assert.equal(rekap.summary.prevEnd, '2026-01-31');
    assert.equal(
      buildRecap([], '2028-02', '2028-05-01').daily.length,
      29,
    );
  });
});

describe('pembanding bulan lalu', () => {
  test('mentok di hari terakhir kalau bulan lalu lebih pendek', () => {
    const { summary } = buildRecap(
      [keluar('2026-02-28', 50)],
      '2026-03',
      '2026-03-31',
    );
    assert.equal(summary.prevEnd, '2026-02-28');
    assert.equal(summary.prevSamePeriodExpense, 50);
  });

  test('Januari dibandingkan dengan Desember tahun sebelumnya', () => {
    const { summary, trend } = buildRecap(
      [keluar('2026-12-05', 40), keluar('2026-12-06', 60)],
      '2027-01',
      '2027-01-05',
    );
    assert.equal(summary.prevStart, '2026-12-01');
    assert.equal(summary.prevEnd, '2026-12-05');
    assert.equal(summary.prevSamePeriodExpense, 40);
    assert.equal(trend[0].month, '2026-08');
    assert.equal(trend[4].expense, 100);
  });
});

test('bulan kosong tidak bikin NaN', () => {
  const rekap = buildRecap([], '2026-08', HARI_INI);
  assert.equal(rekap.txCount, 0);
  assert.equal(rekap.dailyAverage, 0);
  assert.equal(rekap.biggestDay, null);
  assert.equal(rekap.summary.net, 0);
  assert.equal(rekap.summary.percentIncomeSpent, null);
  assert.deepEqual(rekap.byCategory, []);
});

describe('jendela tren', () => {
  test('bulan di dalam jendela tidak menggeser', () => {
    assert.equal(jendelaTren('2026-05', HARI_INI).at(-1), '2026-10');
  });

  test('bulan yang lebih lama jadi paling kanan', () => {
    assert.deepEqual(jendelaTren('2026-02', HARI_INI), [
      '2025-09',
      '2025-10',
      '2025-11',
      '2025-12',
      '2026-01',
      '2026-02',
    ]);
  });

  test('rentang ikut memuat bulan pembanding dan berhenti di hari ini', () => {
    assert.deepEqual(rentangRekap('2026-10', HARI_INI), {
      start: '2026-05-01',
      end: HARI_INI,
    });
    assert.deepEqual(rentangRekap('2026-05', HARI_INI), {
      start: '2026-04-01',
      end: HARI_INI,
    });
    assert.deepEqual(rentangRekap('2026-02', HARI_INI), {
      start: '2025-09-01',
      end: '2026-02-28',
    });
  });
});

test('kategori: lima teratas, sisanya masuk Lainnya', () => {
  const data = [
    ['Belanja', 30],
    ['Lainnya', 500],
    ['Makanan', 100],
    ['Tagihan', 50],
    ['Hiburan', 20],
    ['Transportasi', 40],
    ['Kesehatan', 10],
  ].map(([categoryName, amount]) => ({ categoryName, amount }));
  const hasil = kelompokkanKategori(data);

  assert.deepEqual(
    hasil.map((d) => [d.categoryName, d.amount]),
    [
      ['Makanan', 100],
      ['Tagihan', 50],
      ['Transportasi', 40],
      ['Belanja', 30],
      ['Hiburan', 20],
      ['Lainnya', 510],
    ],
  );
  // Dikelompokkan dua kali hasilnya tetap sama.
  assert.deepEqual(kelompokkanKategori(hasil), hasil);
});

test('transaksi tanpa kategori tetap ikut', () => {
  const { byCategory } = buildRecap(
    [keluar('2026-10-02', 70, null)],
    '2026-10',
    HARI_INI,
  );
  assert.deepEqual(byCategory, [{ categoryName: 'Tanpa kategori', amount: 70 }]);
});

test('bulanRekapValid', () => {
  for (const bulan of ['2026-10', '2026-01', '2000-01']) {
    assert.equal(bulanRekapValid(bulan, HARI_INI), true, bulan);
  }
  for (const bulan of ['2026-11', '2026-13', '2026-1', '1999-12', '', 'okt', null, undefined]) {
    assert.equal(bulanRekapValid(bulan, HARI_INI), false, String(bulan));
  }
});
