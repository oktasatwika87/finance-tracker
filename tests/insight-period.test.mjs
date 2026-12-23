// Test untuk lib/insight-period.ts.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import {
  getInsightPeriods,
  shiftDays,
  tandaiHariAktif,
} from '../lib/insight-period.ts';

describe('getInsightPeriods', () => {
  test('dua periode 30 hari yang nyambung', () => {
    assert.deepEqual(getInsightPeriods('2026-10-16'), {
      current: { start: '2026-09-17', end: '2026-10-16' },
      prev: { start: '2026-08-18', end: '2026-09-16' },
    });
  });

  test('lintas tahun', () => {
    const { current, prev } = getInsightPeriods('2027-01-10');
    assert.equal(current.start, '2026-12-12');
    assert.equal(prev.end, '2026-12-11');
  });
});

describe('shiftDays', () => {
  test('lewat akhir Februari', () => {
    assert.equal(shiftDays('2026-03-01', -1), '2026-02-28');
    assert.equal(shiftDays('2028-02-28', 1), '2028-02-29');
  });
});

describe('tandaiHariAktif', () => {
  test('hari pertama, hari terakhir, dan tanggal dobel', () => {
    const hasil = tandaiHariAktif(
      ['2026-09-17', '2026-10-16', '2026-10-16'],
      '2026-09-17',
    );
    assert.equal(hasil.length, 30);
    assert.equal(hasil[0], true);
    assert.equal(hasil[29], true);
    assert.equal(hasil.filter(Boolean).length, 2);
  });

  test('tanggal di luar periode diabaikan', () => {
    const hasil = tandaiHariAktif(['2026-09-16', '2026-10-17'], '2026-09-17');
    assert.equal(hasil.some(Boolean), false);
  });
});
