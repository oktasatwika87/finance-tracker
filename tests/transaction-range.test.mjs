// Test untuk lib/transaction-range.ts.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { akhirBulan, geserBulan, parseRentang } from '../lib/transaction-range.ts';

const HARI_INI = '2026-10-17';

const BULAN_INI = {
  mode: 'bulan',
  bulan: '2026-10',
  start: '2026-10-01',
  end: '2026-10-17',
  batas: '2026-10-31',
};

describe('parseRentang per bulan', () => {
  test('tanpa parameter: bulan berjalan, label berhenti di hari ini', () => {
    assert.deepEqual(parseRentang({}, HARI_INI), BULAN_INI);
  });

  test('bulan lampau tampil sebulan penuh', () => {
    assert.deepEqual(parseRentang({ month: '2026-08' }, HARI_INI), {
      mode: 'bulan',
      bulan: '2026-08',
      start: '2026-08-01',
      end: '2026-08-31',
      batas: '2026-08-31',
    });
  });

  test('bulan depan ditolak', () => {
    assert.deepEqual(parseRentang({ month: '2026-11' }, HARI_INI), BULAN_INI);
  });

  test('format bulan salah jatuh ke bulan berjalan', () => {
    for (const month of ['2026-13', '2026-1', 'okt', '', '2026-10-01']) {
      assert.deepEqual(parseRentang({ month }, HARI_INI), BULAN_INI, month);
    }
  });
});

describe('parseRentang tanggal bebas', () => {
  test('lintas bulan', () => {
    assert.deepEqual(
      parseRentang({ from: '2026-09-18', to: HARI_INI }, HARI_INI),
      {
        mode: 'rentang',
        bulan: '2026-09',
        start: '2026-09-18',
        end: HARI_INI,
        batas: HARI_INI,
      },
    );
  });

  test('lewat hari ini: label dipotong, batas query tidak', () => {
    const hasil = parseRentang({ from: '2026-10-10', to: '2026-10-25' }, HARI_INI);
    assert.equal(hasil.end, HARI_INI);
    assert.equal(hasil.batas, '2026-10-25');
  });

  test('terbalik, setengah isi, atau tanggal ngaco jatuh ke default', () => {
    for (const params of [
      { from: '2026-10-10', to: '2026-10-01' },
      { from: '2026-10-10' },
      { to: '2026-10-10' },
      { from: '2026-02-30', to: '2026-03-05' },
      { from: '2026-10-18', to: '2026-10-20' },
    ]) {
      assert.deepEqual(parseRentang(params, HARI_INI), BULAN_INI);
    }
  });
});

describe('hitungan bulan', () => {
  test('akhir Februari biasa dan kabisat', () => {
    assert.equal(akhirBulan('2026-02'), '2026-02-28');
    assert.equal(akhirBulan('2028-02'), '2028-02-29');
  });

  test('geser lintas tahun', () => {
    assert.equal(geserBulan('2026-01', -1), '2025-12');
    assert.equal(geserBulan('2026-12', 1), '2027-01');
    assert.equal(geserBulan('2026-10', -12), '2025-10');
  });
});
