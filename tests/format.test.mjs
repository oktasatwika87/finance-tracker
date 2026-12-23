// Test untuk lib/format.ts.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { formatRupiah, shiftDay, formatRelatif } from '../lib/format.ts';

// Intl id-ID memakai spasi tak putus di antara "Rp" dan angka. Samakan
// dulu jadi spasi biasa supaya perbandingan tidak bergantung versi ICU.
function rapikanSpasi(s) {
  return s.replace(/[\u00a0\u202f]/g, ' ');
}

describe('shiftDay', () => {
  test('mundur 1 hari lintas bulan: 2026-03-01 jadi 2026-02-28', () => {
    assert.equal(shiftDay('2026-03-01', -1), '2026-02-28');
  });

  test('mundur 1 hari lintas tahun: 2026-01-01 jadi 2025-12-31', () => {
    assert.equal(shiftDay('2026-01-01', -1), '2025-12-31');
  });

  test('maju 1 hari lintas tahun: 2025-12-31 jadi 2026-01-01', () => {
    assert.equal(shiftDay('2025-12-31', 1), '2026-01-01');
  });
});

describe('formatRupiah', () => {
  test('pemisah ribuan memakai titik', () => {
    assert.equal(rapikanSpasi(formatRupiah(2659198)), 'Rp 2.659.198');
    assert.equal(rapikanSpasi(formatRupiah(1000)), 'Rp 1.000');
  });

  test('nol jadi Rp 0 tanpa tanda plus', () => {
    assert.equal(rapikanSpasi(formatRupiah(0)), 'Rp 0');
  });

  test('tanpa desimal, dibulatkan ke rupiah terdekat', () => {
    assert.equal(rapikanSpasi(formatRupiah(1234.5)), 'Rp 1.235');
  });
});

test('formatRelatif memilih satuan terbesar', () => {
  const sekarang = Date.parse('2026-10-17T12:00:00Z');
  const lalu = (detik) => new Date(sekarang - detik * 1000).toISOString();
  assert.equal(formatRelatif(lalu(20), sekarang), 'baru saja');
  assert.equal(formatRelatif(lalu(5 * 60), sekarang), '5 menit yang lalu');
  assert.equal(formatRelatif(lalu(3 * 3600), sekarang), '3 jam yang lalu');
  assert.equal(formatRelatif(lalu(86400), sekarang), 'kemarin');
  assert.equal(formatRelatif(lalu(10 * 86400), sekarang), '10 hari yang lalu');
});
