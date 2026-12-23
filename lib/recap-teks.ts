// Kalimat ringkasan bulan. Dipakai kartu Ringkasan dan laporan cetak, biar
// bunyinya sama.
import { formatBulanPanjang, formatRentang, formatRupiah } from './format.ts';
import type { Recap } from './recap.ts';

// Selisih pengeluaran dengan periode pembanding. Tanggalnya dipisah,
// soalnya di kartu gak boleh kepotong ganti baris.
export function kalimatSelisih(rekap: Recap): {
  awal: string;
  rentang: string;
  akhir: string;
} {
  const { prevStart, prevEnd, prevSamePeriodExpense, deltaExpense } =
    rekap.summary;
  const rentang = formatRentang(prevStart, prevEnd);

  // Bulan kosong jangan dibilang "lebih hemat", datanya memang belum ada.
  if (rekap.txCount === 0) {
    return {
      awal: 'Belum ada transaksi untuk dibandingkan dengan ',
      rentang,
      akhir: '',
    };
  }
  if (prevSamePeriodExpense === 0) {
    return {
      awal: 'Tidak ada pengeluaran di ',
      rentang,
      akhir: ' untuk dibandingkan',
    };
  }
  if (deltaExpense === 0) {
    return { awal: 'Pengeluaran sama dengan ', rentang, akhir: '' };
  }
  const arah = deltaExpense < 0 ? 'hemat' : 'banyak';
  return {
    awal: `Pengeluaran ${formatRupiah(Math.abs(deltaExpense))} lebih ${arah} dari `,
    rentang,
    akhir: '',
  };
}

export function kalimatPersen(rekap: Recap): string {
  const persen = rekap.summary.percentIncomeSpent;
  const nama = rekap.current ? 'bulan ini' : formatBulanPanjang(rekap.start);
  return persen === null
    ? `Belum ada pemasukan ${rekap.current ? nama : `di ${nama}`}`
    : `${persen}% dari pemasukan ${nama} sudah keluar`;
}
