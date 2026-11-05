// Test untuk lib/date.ts. Jam sekarang dipalsukan dengan mock timers bawaan
// node:test (otomatis dipulihkan setiap test selesai), dan APP_TIMEZONE
// dikembalikan ke nilai awal setelah setiap test.
import { afterEach, beforeEach, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { getLastNMonths, getMonthRange, getToday } from '../lib/date.ts';

let zonaAwal;

beforeEach(() => {
  zonaAwal = process.env.APP_TIMEZONE;
});

afterEach(() => {
  if (zonaAwal === undefined) delete process.env.APP_TIMEZONE;
  else process.env.APP_TIMEZONE = zonaAwal;
});

function aturWaktu(t, iso, zona) {
  process.env.APP_TIMEZONE = zona;
  t.mock.timers.enable({ apis: ['Date'], now: Date.parse(iso) });
}

describe('getToday', () => {
  test('2026-10-06T16:30:00Z di Asia/Jakarta jadi 2026-10-06', (t) => {
    aturWaktu(t, '2026-10-06T16:30:00Z', 'Asia/Jakarta');
    assert.equal(getToday(), '2026-10-06');
  });

  test('2026-10-06T16:30:00Z di Asia/Makassar jadi 2026-10-07', (t) => {
    aturWaktu(t, '2026-10-06T16:30:00Z', 'Asia/Makassar');
    assert.equal(getToday(), '2026-10-07');
  });
});

describe('getMonthRange', () => {
  test('lintas tahun: dari Januari 2026 mundur ke Desember 2025', (t) => {
    aturWaktu(t, '2026-01-15T05:00:00Z', 'Asia/Jakarta');
    assert.deepEqual(getMonthRange(0), { start: '2026-01-01', end: '2026-01-31' });
    assert.deepEqual(getMonthRange(1), { start: '2025-12-01', end: '2025-12-31' });
    assert.deepEqual(getMonthRange(13), { start: '2024-12-01', end: '2024-12-31' });
  });

  test('bulan ditentukan oleh APP_TIMEZONE, bukan UTC', (t) => {
    // 2025-12-31T17:30:00Z sudah 1 Januari 2026 pukul 00.30 WIB.
    aturWaktu(t, '2025-12-31T17:30:00Z', 'Asia/Jakarta');
    assert.deepEqual(getMonthRange(0), { start: '2026-01-01', end: '2026-01-31' });
    assert.deepEqual(getMonthRange(1), { start: '2025-12-01', end: '2025-12-31' });
  });

  test('Februari 2026 berakhir di tanggal 28', (t) => {
    aturWaktu(t, '2026-03-10T05:00:00Z', 'Asia/Jakarta');
    assert.deepEqual(getMonthRange(1), { start: '2026-02-01', end: '2026-02-28' });
  });

  test('Februari 2028 (kabisat) berakhir di tanggal 29', (t) => {
    aturWaktu(t, '2028-03-10T05:00:00Z', 'Asia/Jakarta');
    assert.deepEqual(getMonthRange(1), { start: '2028-02-01', end: '2028-02-29' });
  });
});

describe('getLastNMonths', () => {
  test('lintas tahun: tiga bulan terakhir dari Januari 2026', (t) => {
    aturWaktu(t, '2026-01-15T05:00:00Z', 'Asia/Jakarta');
    assert.deepEqual(getLastNMonths(3), [
      { key: '2025-11', label: 'Nov', start: '2025-11-01', end: '2025-11-30' },
      { key: '2025-12', label: 'Des', start: '2025-12-01', end: '2025-12-31' },
      { key: '2026-01', label: 'Jan', start: '2026-01-01', end: '2026-01-31' },
    ]);
  });

  test('Februari 2026 berakhir di tanggal 28', (t) => {
    aturWaktu(t, '2026-03-10T05:00:00Z', 'Asia/Jakarta');
    assert.deepEqual(getLastNMonths(2), [
      { key: '2026-02', label: 'Feb', start: '2026-02-01', end: '2026-02-28' },
      { key: '2026-03', label: 'Mar', start: '2026-03-01', end: '2026-03-31' },
    ]);
  });
});
