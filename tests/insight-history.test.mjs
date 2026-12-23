// Test untuk lib/insight-history.ts.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import {
  bacaBatas,
  kursorValid,
  potongHalaman,
  segarkanRiwayat,
  tambahTanpaDobel,
} from '../lib/insight-history.ts';
import { formatHariDibuat, formatPeriode } from '../lib/format.ts';

const item = (n) => ({
  id: `i${n}`,
  created_at: `2026-10-${String(n).padStart(2, '0')}T03:00:00.123456+00:00`,
});
const id = (items) => items.map((x) => x.id).join(' ');

describe('kursorValid', () => {
  test('bentuk dari Postgres dan toISOString diterima', () => {
    assert.ok(kursorValid('2026-10-09T03:00:00.123456+00:00'));
    assert.ok(kursorValid('2026-10-09T03:00:00+07:00'));
    assert.ok(kursorValid('2026-10-09T03:00:00.123Z'));
    assert.ok(kursorValid('2028-02-29T00:00:00Z'));
  });

  test('selain itu ditolak', () => {
    for (const salah of [
      '',
      'kemarin',
      '2026-10-09',
      '2026-10-09T03:00:00',
      '2026-02-30T03:00:00Z',
      '2026-13-01T03:00:00Z',
      '2026-10-09T24:00:00Z',
      '2026-10-09T03:00:00 00:00',
      '2026-10-09T03:00:00Z,id.gt.0',
      '0000-01-01T00:00:00Z',
    ]) {
      assert.equal(kursorValid(salah), false, salah);
    }
  });
});

describe('bacaBatas', () => {
  test('kosong = 10, lebih dari 20 dipotong', () => {
    assert.equal(bacaBatas(null), 10);
    assert.equal(bacaBatas('1'), 1);
    assert.equal(bacaBatas('20'), 20);
    assert.equal(bacaBatas('500'), 20);
  });

  test('bukan bilangan bulat positif = null', () => {
    for (const salah of ['', '0', '-1', '1.5', 'abc', '1e3']) {
      assert.equal(bacaBatas(salah), null, salah);
    }
  });
});

describe('potongHalaman', () => {
  test('ada sisa: kursor = created_at item terakhir, mikrodetiknya utuh', () => {
    const h = potongHalaman([item(9), item(8), item(7)], 2);
    assert.equal(id(h.items), 'i9 i8');
    assert.equal(h.nextBefore, '2026-10-08T03:00:00.123456+00:00');
  });

  test('pas atau kurang: kursor null', () => {
    assert.equal(potongHalaman([item(9), item(8)], 2).nextBefore, null);
    assert.deepEqual(potongHalaman([], 2), { items: [], nextBefore: null });
  });
});

test('tambahTanpaDobel melewati id yang sudah ada', () => {
  assert.equal(
    id(tambahTanpaDobel([item(9), item(8)], [item(8), item(7)])),
    'i9 i8 i7',
  );
});

describe('segarkanRiwayat', () => {
  test('yang sudah dimuat tetap ada, kursornya ikut yang di layar', () => {
    const hasil = segarkanRiwayat(
      { items: [item(9), item(8)], nextBefore: 'server' },
      { items: [item(8), item(7), item(6)], nextBefore: 'layar' },
      'i10',
    );
    assert.equal(id(hasil.items), 'i9 i8 i7 i6');
    assert.equal(hasil.nextBefore, 'layar');
  });

  test('belum pernah muat lagi: ikut server', () => {
    const hasil = segarkanRiwayat(
      { items: [item(9), item(8)], nextBefore: 'server' },
      { items: [item(9), item(8)], nextBefore: 'layar' },
      'i10',
    );
    assert.equal(hasil.nextBefore, 'server');
  });

  test('yang tampil di Hasil terakhir gak ikut masuk riwayat', () => {
    const hasil = segarkanRiwayat(
      { items: [item(8)], nextBefore: null },
      { items: [item(9), item(8)], nextBefore: null },
      'i9',
    );
    assert.equal(id(hasil.items), 'i8');
  });
});

describe('teks tanggal riwayat', () => {
  test('hari ikut zona aplikasi, bukan UTC', () => {
    const iso = '2026-10-08T18:30:00+00:00';
    assert.equal(formatHariDibuat(iso, 'Asia/Jakarta', '2026'), 'Jumat, 9 Okt');
    assert.equal(formatHariDibuat(iso, 'UTC', '2026'), 'Kamis, 8 Okt');
  });

  test('beda tahun ditulis lengkap', () => {
    assert.equal(
      formatHariDibuat('2025-10-09T03:00:00Z', 'Asia/Jakarta', '2026'),
      'Kamis, 9 Okt 2025',
    );
  });

  test('periode kosong = undefined', () => {
    assert.equal(formatPeriode(null, '2026-10-09'), undefined);
    assert.equal(formatPeriode('2026-09-10', '2026-10-09'), '10 Sep \u2013 9 Okt');
  });
});
