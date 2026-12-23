// Test untuk lib/budget.ts.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import {
  budgetCrossing,
  budgetPercent,
  budgetStatus,
  buildBudgetOverview,
  ringkasPengeluaran,
  sisaHariBulan,
} from '../lib/budget.ts';

const KATEGORI = [
  { id: 'gaji', name: 'Gaji', type: 'income' },
  { id: 'makan', name: 'Makanan', type: 'expense' },
  { id: 'jalan', name: 'Transportasi', type: 'expense' },
  { id: 'hiburan', name: 'Hiburan', type: 'expense' },
  { id: 'belanja', name: 'Belanja', type: 'expense' },
  { id: 'sehat', name: 'Kesehatan', type: 'expense' },
];

const anggaran = (category_id, monthly_limit) => ({
  id: `b-${category_id ?? 'total'}`,
  category_id,
  monthly_limit,
});

const totalSaja = (today, limit, terpakai) =>
  buildBudgetOverview({
    budgets: [anggaran(null, limit)],
    expenseByCategory: [{ categoryId: 'makan', amount: terpakai }],
    categories: KATEGORI,
    today,
  }).total;

describe('status dan persen', () => {
  test('batas status di 80 dan 100 persen', () => {
    assert.equal(budgetStatus(0, 1000), 'aman');
    assert.equal(budgetStatus(799, 1000), 'aman');
    assert.equal(budgetStatus(800, 1000), 'mendekati');
    assert.equal(budgetStatus(999, 1000), 'mendekati');
    assert.equal(budgetStatus(1000, 1000), 'lewat');
    assert.equal(budgetStatus(1250, 1000), 'lewat');
  });

  test('batas 80 persen tetap pas buat nominal desimal', () => {
    for (const limit of [0.35, 1.1, 33.35, 1234.55, 999_999_999.95]) {
      const batas = Math.round(limit * 80) / 100;
      assert.equal(budgetStatus(batas, limit), 'mendekati', `limit ${limit}`);
    }
  });

  test('persen yang dibulatkan gak nyebrang status', () => {
    assert.equal(budgetPercent(799, 1000), 79);
    assert.equal(budgetPercent(800, 1000), 80);
    assert.equal(budgetPercent(999, 1000), 99);
    assert.equal(budgetPercent(1000, 1000), 100);
    assert.equal(budgetPercent(1250, 1000), 125);
    assert.equal(budgetPercent(412_000, 450_000), 92);
  });
});

describe('budgetCrossing', () => {
  test('status naik', () => {
    assert.equal(budgetCrossing(700, 850, 1000), 'mendekati');
    assert.equal(budgetCrossing(850, 1000, 1000), 'lewat');
    assert.equal(budgetCrossing(100, 1500, 1000), 'lewat');
  });

  test('status tetap', () => {
    assert.equal(budgetCrossing(100, 200, 1000), null);
    assert.equal(budgetCrossing(850, 900, 1000), null);
    assert.equal(budgetCrossing(1100, 1200, 1000), null);
  });

  test('status turun', () => {
    assert.equal(budgetCrossing(1200, 900, 1000), null);
    assert.equal(budgetCrossing(850, 100, 1000), null);
  });

  test('sisa hitungan desimal gak bikin status meleset', () => {
    // Di JavaScript 0.7 + 0.1 hasilnya 0.7999..., sedikit di bawah 0.8.
    assert.equal(budgetCrossing(0.7 + 0.1, 0.9, 1), null);
    assert.equal(budgetCrossing(0.5, 0.7 + 0.1 + 0.2, 1), 'lewat');
  });
});

describe('anggaran total', () => {
  test('sisa hari di awal, tengah, dan akhir bulan', () => {
    assert.equal(totalSaja('2026-10-01', 3100, 0).perDayLeft, 100);
    assert.equal(totalSaja('2026-10-17', 3500, 2000).perDayLeft, 100);
    assert.equal(totalSaja('2026-10-31', 3500, 2000).perDayLeft, 1500);
  });

  test('laju ideal ikut jumlah hari bulannya', () => {
    assert.equal(Math.round(totalSaja('2026-10-17', 1, 0).idealPercent), 55);
    assert.equal(totalSaja('2026-02-14', 1, 0).idealPercent, 50);
    assert.equal(totalSaja('2026-02-28', 1, 0).idealPercent, 100);
    assert.ok(totalSaja('2028-02-28', 1, 0).idealPercent < 100);
    assert.equal(totalSaja('2028-02-29', 1, 0).idealPercent, 100);
  });

  test('sudah lewat: sisa negatif, jatah per hari nol', () => {
    const total = totalSaja('2026-10-17', 1000, 1250);
    assert.equal(total.remaining, -250);
    assert.equal(total.perDayLeft, 0);
    assert.equal(total.percent, 125);
    assert.equal(total.status, 'lewat');
  });

  test('pengeluaran tanpa kategori ikut ke total', () => {
    const { total } = buildBudgetOverview({
      budgets: [anggaran(null, 1000)],
      expenseByCategory: [
        { categoryId: 'makan', amount: 200 },
        { categoryId: null, amount: 100 },
      ],
      categories: KATEGORI,
      today: '2026-10-17',
    });
    assert.equal(total.spent, 300);
  });
});

describe('anggaran per kategori', () => {
  const hasil = buildBudgetOverview({
    budgets: [
      anggaran('makan', 1_400_000),
      anggaran('jalan', 450_000),
      anggaran('hiburan', 120_000),
    ],
    expenseByCategory: [
      { categoryId: 'makan', amount: 900_000 },
      { categoryId: 'makan', amount: 62_000 },
      { categoryId: 'jalan', amount: 412_000 },
      { categoryId: 'hiburan', amount: 150_000 },
      { categoryId: 'belanja', amount: 318_500 },
    ],
    categories: KATEGORI,
    today: '2026-10-17',
  });

  test('urut dari persen terbesar', () => {
    assert.deepEqual(
      hasil.categories.map((k) => [k.name, k.percent, k.status, k.remaining]),
      [
        ['Hiburan', 125, 'lewat', -30_000],
        ['Transportasi', 92, 'mendekati', 38_000],
        ['Makanan', 69, 'aman', 438_000],
      ],
    );
  });

  test('yang belum punya anggaran, tanpa kategori pemasukan', () => {
    assert.deepEqual(hasil.unbudgeted, [
      { categoryId: 'belanja', name: 'Belanja', spent: 318_500 },
      { categoryId: 'sehat', name: 'Kesehatan', spent: 0 },
    ]);
  });

  test('total null kalau belum diatur', () => {
    assert.equal(hasil.total, null);
  });
});

describe('sisa hari', () => {
  test('hari ini ikut dihitung', () => {
    assert.equal(sisaHariBulan('2026-10-17'), 15);
    assert.equal(sisaHariBulan('2026-10-31'), 1);
    assert.equal(sisaHariBulan('2028-02-01'), 29);
  });
});

describe('ringkasan pengeluaran dan saran', () => {
  const tx = (date, amount, category_id = 'makan') => ({
    date,
    amount,
    category_id,
  });

  test('bulan ini dipisah dari bulan sebelumnya', () => {
    const { expenseByCategory, saran } = ringkasPengeluaran(
      [
        tx('2026-07-01', 300_000),
        tx('2026-08-10', 330_000),
        tx('2026-09-30', 360_000),
        tx('2026-09-05', 90_000, null),
        tx('2026-10-01', 50_000),
        tx('2026-10-17', 25_000),
      ],
      '2026-10-17',
    );
    assert.deepEqual(expenseByCategory, [
      { categoryId: 'makan', amount: 75_000 },
    ]);
    assert.deepEqual(saran, {
      bulan: 3,
      total: 360_000,
      perKategori: { makan: 330_000 },
    });
  });

  test('besok dan data sebelum tiga bulan gak dihitung', () => {
    const { expenseByCategory, saran } = ringkasPengeluaran(
      [tx('2026-06-30', 900_000), tx('2026-10-18', 10_000)],
      '2026-10-17',
    );
    assert.deepEqual(expenseByCategory, []);
    assert.deepEqual(saran, { bulan: 0, total: 0, perKategori: {} });
  });

  test('pembagi ikut jumlah bulan yang ada datanya, lewat tahun baru juga', () => {
    const satu = ringkasPengeluaran([tx('2025-12-20', 200_000)], '2026-01-05');
    assert.equal(satu.saran.bulan, 1);
    assert.equal(satu.saran.perKategori.makan, 200_000);

    const dua = ringkasPengeluaran(
      [tx('2025-11-20', 200_000), tx('2025-12-01', 45_700, 'jalan')],
      '2026-01-05',
    );
    assert.equal(dua.saran.bulan, 2);
    assert.equal(dua.saran.perKategori.makan, 100_000);
    assert.equal(dua.saran.perKategori.jalan, 23_000);
  });
});
