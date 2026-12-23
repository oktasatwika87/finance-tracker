import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ambilSemua } from '../lib/ambil-semua.ts';

// Tabel tiruan. `maks` = batas baris per respons di server.
function tabel(jumlah, maks = 1000) {
  const isi = Array.from({ length: jumlah }, (_, i) => i);
  const panggilan = [];
  const ambil = async (dari, sampai) => {
    panggilan.push(dari);
    return {
      data: isi.slice(dari, Math.min(sampai + 1, dari + maks)),
      error: null,
      count: jumlah,
    };
  };
  return { isi, panggilan, ambil };
}

test('semua baris keambil sekali, urut', async () => {
  for (const n of [0, 1, 999, 1000, 1001, 2500]) {
    const t = tabel(n);
    assert.deepEqual(await ambilSemua(t.ambil), t.isi, String(n));
  }
});

test('pas 1000 baris gak minta halaman kedua', async () => {
  const t = tabel(1000);
  await ambilSemua(t.ambil);
  assert.deepEqual(t.panggilan, [0]);
});

test('tetap lengkap kalau batas servernya lebih kecil', async () => {
  const t = tabel(1300, 500);
  assert.deepEqual(await ambilSemua(t.ambil), t.isi);
});

test('berhenti kalau barisnya berkurang di tengah jalan', async () => {
  const hasil = await ambilSemua(async (dari) => ({
    data: dari === 0 ? [1, 2] : [],
    error: null,
    count: 5,
  }));
  assert.deepEqual(hasil, [1, 2]);
});

test('error dari database dilempar', async () => {
  const error = new Error('putus');
  await assert.rejects(
    ambilSemua(async () => ({ data: null, error, count: null })),
    error,
  );
});
