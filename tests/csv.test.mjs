// Test untuk lib/csv.ts.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { toCsv } from '../lib/csv.ts';

// Satu nilai jadi satu baris, tanpa header dan tanpa BOM.
const satu = (nilai) => toCsv(['A'], [[nilai]]).slice('\uFEFFA\r\n'.length, -2);

describe('bentuk file', () => {
  test('BOM, titik koma, dan CRLF', () => {
    assert.equal(
      toCsv(['Tanggal', 'Jumlah'], [['2026-10-17', 45000]]),
      '\uFEFFTanggal;Jumlah\r\n2026-10-17;45000\r\n',
    );
  });

  test('tanpa baris tetap ada header', () => {
    assert.equal(toCsv(['A', 'B'], []), '\uFEFFA;B\r\n');
  });
});

describe('isi nilai', () => {
  test('teks biasa, koma, dan emoji dibiarkan', () => {
    assert.equal(satu('Kopi susu, gula aren'), 'Kopi susu, gula aren');
    assert.equal(satu('Nasi goreng 🍳'), 'Nasi goreng 🍳');
  });

  test('titik koma, kutip, dan baris baru dibungkus kutip', () => {
    assert.equal(satu('a;b'), '"a;b"');
    assert.equal(satu('kata "ini"'), '"kata ""ini"""');
    assert.equal(satu('atas\nbawah'), '"atas\nbawah"');
    assert.equal(satu('atas\r\nbawah'), '"atas\r\nbawah"');
  });

  test('null jadi kosong', () => {
    assert.equal(satu(null), '');
    assert.equal(toCsv(['A', 'B', 'C'], [['x', null, 'y']]), '\uFEFFA;B;C\r\nx;;y\r\n');
  });

  test('angka apa adanya, termasuk desimal dan minus', () => {
    assert.equal(satu(0), '0');
    assert.equal(satu(15000.5), '15000.5');
    assert.equal(satu(999999999999.99), '999999999999.99');
    assert.equal(satu(-10), '-10');
  });
});

describe('teks yang mirip rumus', () => {
  test('diberi petik satu di depan', () => {
    assert.equal(satu('=1+1'), "'=1+1");
    assert.equal(satu('+6281234'), "'+6281234");
    assert.equal(satu('-10'), "'-10");
    assert.equal(satu('@SUM(A1)'), "'@SUM(A1)");
    assert.equal(satu('\t=1+1'), "'\t=1+1");
    assert.equal(satu('\r=1+1'), '"\'\r=1+1"');
  });

  test('tetap dibungkus kutip kalau berisi titik koma', () => {
    assert.equal(satu('=HYPERLINK("x";"y")'), '"\'=HYPERLINK(""x"";""y"")"');
  });

  test('tanda di tengah teks tidak diubah', () => {
    assert.equal(satu('beli 2+1'), 'beli 2+1');
  });
});
