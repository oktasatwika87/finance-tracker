// Test untuk lib/spending-pace.ts. Semua tanggal berupa tanggal kalender
// YYYY-MM-DD, jadi hasilnya tidak bergantung pada jam atau zona waktu.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSpendingPace,
  getSpendingComparison,
} from '../lib/spending-pace.ts';

function keluar(date, amount) {
  return { amount, type: 'expense', date };
}

function masuk(date, amount) {
  return { amount, type: 'income', date };
}

// Nilai current untuk hari 1 sampai n.
function seriBulanIni(pace, n) {
  return pace.points.slice(0, n).map((p) => p.current);
}

// Titik terakhir yang previous-nya bukan null.
function akhirSeriBulanLalu(pace) {
  const terisi = pace.points.filter((p) => p.previous !== null);
  return terisi[terisi.length - 1];
}

const DATA_SEPTEMBER = [
  keluar('2026-09-13', 2000000),
  keluar('2026-09-14', 659198),
];

const DATA_SEPTEMBER_OKTOBER = [
  ...DATA_SEPTEMBER,
  keluar('2026-09-30', 10000),
  keluar('2026-10-01', 20000),
  keluar('2026-10-05', 30000),
  keluar('2026-10-09', 5000),
];

describe('buildSpendingPace', () => {
  test('Oktober kosong: hari 1-7 bernilai 0, seri September berakhir di 2659198', () => {
    const pace = buildSpendingPace(DATA_SEPTEMBER, '2026-10-07');

    assert.equal(pace.points.length, 31);
    assert.equal(pace.points[0].date, '2026-10-01');
    assert.equal(pace.points[30].date, '2026-10-31');
    assert.deepEqual(seriBulanIni(pace, 7), [0, 0, 0, 0, 0, 0, 0]);
    // Hari setelah hari ini belum terjadi, jadi null.
    assert.ok(pace.points.slice(7).every((p) => p.current === null));

    assert.equal(pace.prevYear, 2026);
    assert.equal(pace.prevMonth, 9);
    assert.equal(pace.daysPrev, 30);
    assert.equal(pace.prevMonthTotal, 2659198);

    const akhir = akhirSeriBulanLalu(pace);
    assert.equal(akhir.day, 30);
    assert.equal(akhir.previous, 2659198);
    // September tidak punya tanggal 31.
    assert.equal(pace.points[30].previous, null);
  });

  test('Oktober berisi: hari 1-7 kumulatif dan transaksi 9 Okt tidak dihitung', () => {
    const pace = buildSpendingPace(DATA_SEPTEMBER_OKTOBER, '2026-10-07');

    assert.deepEqual(
      seriBulanIni(pace, 7),
      [20000, 20000, 20000, 20000, 50000, 50000, 50000]
    );
    // 9 Okt ada setelah hari ini: titik setelah hari ini tetap null dan
    // tidak ada nilai yang ikut memuat 5000 tersebut.
    assert.ok(pace.points.slice(7).every((p) => p.current === null));
    assert.ok(pace.points.every((p) => p.current === null || p.current <= 50000));

    assert.equal(akhirSeriBulanLalu(pace).previous, 2669198);
    assert.equal(pace.prevMonthTotal, 2669198);
  });

  test('lintas tahun: hari ini 2026-01-05, bulan lalu Desember 2025', () => {
    const txs = [
      keluar('2025-12-03', 100000),
      keluar('2025-12-31', 5000),
      keluar('2026-01-02', 20000),
      // Bulan yang sama di tahun lain tidak boleh ikut terhitung.
      keluar('2025-01-03', 999),
      keluar('2024-12-03', 777),
    ];
    const pace = buildSpendingPace(txs, '2026-01-05');

    assert.equal(pace.prevYear, 2025);
    assert.equal(pace.prevMonth, 12);
    assert.equal(pace.daysPrev, 31);
    assert.equal(pace.prevMonthTotal, 105000);
    assert.equal(pace.points[0].date, '2026-01-01');
    assert.deepEqual(seriBulanIni(pace, 5), [0, 20000, 20000, 20000, 20000]);
    assert.equal(pace.points[30].previous, 105000);
  });
});

describe('getSpendingComparison', () => {
  test('hari ini 2026-03-30: pembanding memakai Februari s.d. tanggal 28', () => {
    const txs = [
      keluar('2026-02-10', 100000),
      keluar('2026-02-28', 50000),
      keluar('2026-03-02', 30000),
      keluar('2026-03-30', 10000),
    ];
    const pace = buildSpendingPace(txs, '2026-03-30');

    assert.equal(pace.prevYear, 2026);
    assert.equal(pace.prevMonth, 2);
    assert.equal(pace.daysPrev, 28);
    // Tanggal 29, 30, dan 31 tidak ada di Februari 2026.
    assert.deepEqual(
      pace.points.slice(28).map((p) => p.previous),
      [null, null, null]
    );
    assert.deepEqual(getSpendingComparison(pace, 30), {
      current: 40000,
      previous: 150000,
      matchedDay: 28,
    });
  });

  test('lintas tahun: L diambil dari Desember 2025 s.d. tanggal 5', () => {
    const txs = [
      keluar('2025-12-03', 100000),
      keluar('2025-12-31', 5000),
      keluar('2026-01-02', 20000),
    ];
    const pace = buildSpendingPace(txs, '2026-01-05');

    assert.deepEqual(getSpendingComparison(pace, 5), {
      current: 20000,
      previous: 100000,
      matchedDay: 5,
    });
  });

  test('T < L', () => {
    const txs = [
      keluar('2026-09-03', 100000),
      keluar('2026-09-20', 70000),
      keluar('2026-10-02', 40000),
    ];
    const pace = buildSpendingPace(txs, '2026-10-07');
    const cmp = getSpendingComparison(pace, 7);

    assert.deepEqual(cmp, { current: 40000, previous: 100000, matchedDay: 7 });
    assert.ok(cmp.current < cmp.previous);
  });

  test('T > L', () => {
    const txs = [
      keluar('2026-09-02', 10000),
      keluar('2026-10-01', 25000),
      keluar('2026-10-07', 5000),
    ];
    const pace = buildSpendingPace(txs, '2026-10-07');
    const cmp = getSpendingComparison(pace, 7);

    assert.deepEqual(cmp, { current: 30000, previous: 10000, matchedDay: 7 });
    assert.ok(cmp.current > cmp.previous);
  });

  test('T = L', () => {
    const txs = [
      keluar('2026-09-05', 75000),
      keluar('2026-10-06', 75000),
    ];
    const pace = buildSpendingPace(txs, '2026-10-07');
    const cmp = getSpendingComparison(pace, 7);

    assert.deepEqual(cmp, { current: 75000, previous: 75000, matchedDay: 7 });
  });

  // Kartu memakai prevMonthTotal untuk teks "Belum ada data" dan L untuk
  // persen, jadi keduanya harus bisa berbeda.
  test('L = 0 tetapi prevMonthTotal > 0: bulan lalu tetap dianggap punya data', () => {
    const pace = buildSpendingPace(DATA_SEPTEMBER_OKTOBER, '2026-10-07');
    const cmp = getSpendingComparison(pace, 7);

    assert.deepEqual(cmp, { current: 50000, previous: 0, matchedDay: 7 });
    assert.ok(cmp.current > cmp.previous);
    assert.equal(pace.prevMonthTotal, 2669198);
  });

  test('prevMonthTotal = 0 hanya kalau bulan lalu tanpa pengeluaran', () => {
    const txs = [
      // Pemasukan tidak ikut dihitung sebagai pengeluaran.
      masuk('2026-09-10', 5000000),
      masuk('2026-10-03', 7000000),
      keluar('2026-10-02', 10000),
    ];
    const pace = buildSpendingPace(txs, '2026-10-07');

    assert.equal(pace.prevMonthTotal, 0);
    assert.deepEqual(getSpendingComparison(pace, 7), {
      current: 10000,
      previous: 0,
      matchedDay: 7,
    });
  });
});
