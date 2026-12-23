// Test untuk lib/recap-teks.ts.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { buildRecap } from '../lib/recap.ts';
import { kalimatPersen, kalimatSelisih } from '../lib/recap-teks.ts';

const tx = (type, date, amount) => ({ type, date, amount });
const HARI_INI = '2026-10-17';

// Spasi setelah Rp dari Intl bukan spasi biasa, jadi diratakan dulu.
const selisih = (rows, bulan = '2026-10') => {
  const { awal, rentang, akhir } = kalimatSelisih(
    buildRecap(rows, bulan, HARI_INI),
  );
  return `${awal}${rentang}${akhir}`.replaceAll('\u00a0', ' ');
};
const persen = (rows, bulan = '2026-10') =>
  kalimatPersen(buildRecap(rows, bulan, HARI_INI));

describe('kalimat selisih', () => {
  test('lebih hemat, lebih banyak, dan sama', () => {
    const lalu = tx('expense', '2026-09-05', 100000);
    assert.equal(
      selisih([lalu, tx('expense', '2026-10-05', 70000)]),
      'Pengeluaran Rp 30.000 lebih hemat dari 1–17 Sep',
    );
    assert.equal(
      selisih([lalu, tx('expense', '2026-10-05', 150000)]),
      'Pengeluaran Rp 50.000 lebih banyak dari 1–17 Sep',
    );
    assert.equal(
      selisih([lalu, tx('expense', '2026-10-05', 100000)]),
      'Pengeluaran sama dengan 1–17 Sep',
    );
  });

  test('tanpa pembanding dan bulan kosong', () => {
    assert.equal(
      selisih([tx('expense', '2026-10-05', 70000)]),
      'Tidak ada pengeluaran di 1–17 Sep untuk dibandingkan',
    );
    assert.equal(
      selisih([tx('expense', '2026-09-05', 70000)]),
      'Belum ada transaksi untuk dibandingkan dengan 1–17 Sep',
    );
  });
});

describe('kalimat persen', () => {
  test('bulan berjalan dan bulan lampau', () => {
    const rows = [
      tx('income', '2026-10-01', 1000),
      tx('expense', '2026-10-02', 290),
      tx('income', '2026-09-01', 1000),
      tx('expense', '2026-09-02', 1200),
    ];
    assert.equal(persen(rows), '29% dari pemasukan bulan ini sudah keluar');
    assert.equal(
      persen(rows, '2026-09'),
      '120% dari pemasukan September sudah keluar',
    );
  });

  test('belum ada pemasukan', () => {
    const rows = [
      tx('expense', '2026-10-02', 290),
      tx('expense', '2026-09-02', 290),
    ];
    assert.equal(persen(rows), 'Belum ada pemasukan bulan ini');
    assert.equal(persen(rows, '2026-09'), 'Belum ada pemasukan di September');
  });
});
