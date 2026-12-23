// Test untuk lib/demo-data.ts.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildDemoTransactions, DEMO_BUDGETS } from '../lib/demo-data.ts';

const mundur = (iso, n) =>
  new Date(Date.parse(`${iso}T00:00:00Z`) - n * 86400000)
    .toISOString()
    .slice(0, 10);

const pengeluaran = (daftar) =>
  daftar
    .filter((t) => t.type === 'expense')
    .reduce((total, t) => total + t.amount, 0);

// Kategori diambil dari migrasinya langsung, biar ketahuan kalau namanya beda.
const seed = readFileSync(
  new URL('../supabase/migrations/0002_seed_categories.sql', import.meta.url),
  'utf8',
);
const KATEGORI = new Set(
  [...seed.matchAll(/\('([^']+)', '(income|expense)'\)/g)].map(
    ([, nama, tipe]) => `${tipe}:${nama}`,
  ),
);

for (const today of ['2026-10-17', '2027-01-10', '2028-03-01']) {
  describe(`data contoh ${today}`, () => {
    const data = buildDemoTransactions(today);
    const batas30 = mundur(today, 29);
    const baru = data.filter((t) => t.date >= batas30);

    test('tanggalnya di 60 hari terakhir dan urut', () => {
      const awal = mundur(today, 59);
      assert.ok(data.every((t) => t.date >= awal && t.date <= today));
      const urutan = data.map(
        (t) => `${t.date} ${String(t.menit).padStart(4, '0')}`,
      );
      assert.deepEqual(urutan, [...urutan].sort());
      assert.ok(data.every((t) => t.menit >= 0 && t.menit < 24 * 60));
    });

    test('tiap 30 hari minimal 30 transaksi', () => {
      assert.ok(baru.length >= 30);
      assert.ok(data.length - baru.length >= 30);
    });

    test('kategori dan nominalnya valid', () => {
      for (const t of data) {
        assert.ok(KATEGORI.has(`${t.type}:${t.categoryName}`), t.categoryName);
        assert.ok(t.amount > 0 && t.amount % 500 === 0);
        assert.ok(t.note.length > 0);
      }
    });

    test('dipanggil dua kali hasilnya sama', () => {
      assert.deepEqual(buildDemoTransactions(today), data);
    });
  });
}

test('pengeluaran 30 hari wajar di tanggal berapa pun', () => {
  for (let i = 0; i < 800; i++) {
    const today = mundur('2028-12-31', i);
    const batas30 = mundur(today, 29);
    const total = pengeluaran(
      buildDemoTransactions(today).filter((t) => t.date >= batas30),
    );
    assert.ok(total >= 3_000_000 && total <= 5_500_000, `${today}: ${total}`);
  }
});

test('gaji tanggal 1 dan bonus tanggal 15 bulan lalu', () => {
  const masuk = buildDemoTransactions('2026-10-17').filter(
    (t) => t.type === 'income',
  );
  assert.deepEqual(
    masuk.map((t) => [t.date, t.categoryName, t.amount]),
    [
      ['2026-09-01', 'Gaji', 6_500_000],
      ['2026-09-15', 'Bonus', 750_000],
      ['2026-10-01', 'Gaji', 6_500_000],
    ],
  );
});

test('ojek ke kantor cuma di hari kerja', () => {
  for (const t of buildDemoTransactions('2026-10-17')) {
    if (t.note !== 'Ojek ke kantor') continue;
    const hari = new Date(`${t.date}T00:00:00Z`).getUTCDay();
    assert.ok(hari >= 1 && hari <= 5, t.date);
  }
});

test('anggaran contoh pakai kategori pengeluaran, totalnya satu', () => {
  assert.equal(DEMO_BUDGETS.filter((b) => b.categoryName === null).length, 1);
  for (const b of DEMO_BUDGETS) {
    if (b.categoryName) assert.ok(KATEGORI.has(`expense:${b.categoryName}`));
  }
});
