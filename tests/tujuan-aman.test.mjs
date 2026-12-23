import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tujuanAman } from '../lib/tujuan-aman.ts';

test('alamat di dalam aplikasi dipakai apa adanya', () => {
  assert.equal(tujuanAman('/dashboard'), '/dashboard');
  assert.equal(tujuanAman('/recap?month=2026-10#tren'), '/recap?month=2026-10#tren');
});

test('kosong atau bukan path balik ke beranda', () => {
  for (const next of [null, '', 'dashboard', 'https://situs.com', 'javascript:alert(1)']) {
    assert.equal(tujuanAman(next), '/dashboard', String(next));
  }
});

test('alamat yang kebaca sebagai situs lain ditolak', () => {
  for (const next of ['//situs.com', '/\\situs.com', '/\t/situs.com', '/\n/situs.com', '/.//situs.com', '///situs.com']) {
    assert.equal(tujuanAman(next), '/dashboard', JSON.stringify(next));
  }
});
