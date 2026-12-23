import type { CSSProperties } from 'react';
import { Logo } from '@/components/ui/Logo';
import type { BudgetOverview, BudgetStatus } from '@/lib/budget';
import { getCategoryStyle } from '@/lib/category-style';
import {
  formatBulanTahunPanjang,
  formatDay,
  formatRupiah,
  formatTanggalPendek,
  formatTanggalPendekTahun,
} from '@/lib/format';
import { namaKategoriTx, type Recap } from '@/lib/recap';
import { kalimatPersen, kalimatSelisih } from '@/lib/recap-teks';
import type { TransaksiLaporan } from '@/lib/report-data';
import { GrafikHarian } from './GrafikHarian';

const STATUS: Record<BudgetStatus, string> = {
  aman: 'Aman',
  mendekati: 'Hampir habis',
  lewat: 'Lewat',
};

type Props = {
  /** Email pemilik laporan, atau "Akun demo". */
  akun: string;
  today: string;
  rekap: Recap;
  /** null buat bulan lampau, karena batas anggaran gak disimpan per bulan. */
  anggaran: BudgetOverview | null;
  /** Hanya yang sudah dihitung, urut dari tanggal paling awal. */
  transaksi: TransaksiLaporan[];
  /** Jumlah transaksi yang tanggalnya setelah hari ini. */
  belumDihitung: number;
};

// Satu lembar laporan. Dirender di server dan isinya diam semua.
export function LembarLaporan({
  akun,
  today,
  rekap,
  anggaran,
  transaksi,
  belumDihitung,
}: Props) {
  const { summary, month, end } = rekap;
  const kosong = rekap.txCount === 0;
  const adaPengeluaran = summary.expense > 0;
  const adaAnggaran =
    anggaran !== null &&
    (anggaran.total !== null || anggaran.categories.length > 0);

  return (
    <article className="lp-lembar k-enter" style={{ '--i': 1 } as CSSProperties}>
      <header className="lp-kepala">
        <div className="flex items-center gap-2.5">
          <Logo size={24} />
          <h1>Laporan Keuangan · {formatBulanTahunPanjang(month)}</h1>
        </div>
        <p className="lp-redup">
          {akun} · dicetak {formatTanggalPendekTahun(today)} · data s.d.{' '}
          {formatTanggalPendek(end)}
        </p>
        {belumDihitung > 0 ? (
          <p className="lp-redup">
            {belumDihitung} transaksi bertanggal setelah{' '}
            {formatTanggalPendek(today)} belum dihitung di laporan ini.
          </p>
        ) : null}
      </header>

      <section className="lp-bagian lp-utuh-cetak">
        <h2>Ringkasan</h2>
        <dl className="lp-angka">
          <Angka label="Pemasukan" nilai={summary.income} />
          <Angka label="Pengeluaran" nilai={summary.expense} />
          <Angka label="Saldo bersih" nilai={summary.net} />
        </dl>
        {kosong ? null : <p className="lp-catatan">{kalimat(rekap)}</p>}
      </section>

      {adaAnggaran ? <Anggaran data={anggaran} today={today} /> : null}

      {adaPengeluaran ? (
        <div className="lp-bagian lp-dua lp-utuh-cetak">
          <PerKategori rekap={rekap} />
          <section>
            <h2>Pengeluaran per hari</h2>
            <GrafikHarian rekap={rekap} />
            <p className="lp-catatan">
              Rata-rata {formatRupiah(rekap.dailyAverage)} per hari (garis
              putus-putus).
              {rekap.biggestDay
                ? ` Terbesar ${formatDay(rekap.biggestDay.date)}: ${formatRupiah(rekap.biggestDay.expense)}.`
                : ''}
            </p>
          </section>
        </div>
      ) : null}

      <section className="lp-bagian">
        <h2 id="lp-daftar">Daftar transaksi</h2>
        {kosong ? (
          <p className="lp-redup">Belum ada transaksi di bulan ini.</p>
        ) : (
          <div
            className="lp-geser"
            role="region"
            aria-labelledby="lp-daftar"
            tabIndex={0}
          >
            <DaftarTransaksi data={transaksi} />
          </div>
        )}
      </section>
    </article>
  );
}

function kalimat(rekap: Recap): string {
  const { awal, rentang, akhir } = kalimatSelisih(rekap);
  return `${awal}${rentang}${akhir}. ${kalimatPersen(rekap)}.`;
}

function Angka({ label, nilai }: { label: string; nilai: number }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{formatRupiah(nilai)}</dd>
    </div>
  );
}

function Kategori({
  nama,
  type = 'expense',
}: {
  nama: string;
  type?: 'income' | 'expense';
}) {
  const { tone, colorHex } = getCategoryStyle(nama, type);
  // Warna netral di aplikasi hampir hitam, di kertas dipakai abu-abu.
  const background = tone === 'neutral' ? '#8a96ab' : colorHex;
  return (
    <span className="lp-kategori">
      <span aria-hidden className="lp-titik" style={{ background }} />
      {nama}
    </span>
  );
}

function Anggaran({ data, today }: { data: BudgetOverview; today: string }) {
  const { total, categories } = data;
  const baris = (
    p: BudgetOverview['categories'][number] | NonNullable<typeof total>,
  ) => (
    <>
      <td className="lp-kanan">{formatRupiah(p.limit)}</td>
      <td className="lp-kanan">{formatRupiah(p.spent)}</td>
      <td className="lp-kanan">{formatRupiah(p.remaining)}</td>
      <td className="lp-kanan">{p.percent}%</td>
      <td className="lp-utuh">{STATUS[p.status]}</td>
    </>
  );

  return (
    <section className="lp-bagian lp-utuh-cetak">
      <h2 id="lp-anggaran">Anggaran</h2>
      <div
        className="lp-geser"
        role="region"
        aria-labelledby="lp-anggaran"
        tabIndex={0}
      >
        <table className="lp-tabel">
          <thead>
            <tr>
              <th scope="col">Kategori</th>
              <th scope="col" className="lp-kanan">Batas</th>
              <th scope="col" className="lp-kanan">Terpakai</th>
              <th scope="col" className="lp-kanan">Sisa</th>
              <th scope="col" className="lp-kanan">Persen</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((k) => (
              <tr key={k.budgetId}>
                <th scope="row"><Kategori nama={k.name} /></th>
                {baris(k)}
              </tr>
            ))}
          </tbody>
          {total ? (
            <tfoot>
              <tr>
                <th scope="row">Total bulan ini</th>
                {baris(total)}
              </tr>
            </tfoot>
          ) : null}
        </table>
      </div>
      {total ? (
        <p className="lp-catatan">
          Laju ideal per {formatTanggalPendek(today)}:{' '}
          {Math.round(total.idealPercent)}% dari batas bulanan.
        </p>
      ) : null}
    </section>
  );
}

function PerKategori({ rekap }: { rekap: Recap }) {
  const total = rekap.summary.expense;
  return (
    <section>
      <h2>Per kategori</h2>
      <table className="lp-tabel">
        <thead>
          <tr>
            <th scope="col">Kategori</th>
            <th scope="col" className="lp-kanan">Jumlah</th>
            <th scope="col" className="lp-kanan">Persen</th>
          </tr>
        </thead>
        <tbody>
          {rekap.byCategory.map(({ categoryName, amount }) => {
            const persen = (amount / total) * 100;
            return (
              <tr key={categoryName}>
                <th scope="row"><Kategori nama={categoryName} /></th>
                <td className="lp-kanan">{formatRupiah(amount)}</td>
                <td className="lp-kanan">
                  {persen < 1 ? '<1' : Math.round(persen)}%
                </td>
              </tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">Total</th>
            <td className="lp-kanan">{formatRupiah(total)}</td>
            <td className="lp-kanan">100%</td>
          </tr>
        </tfoot>
      </table>
    </section>
  );
}

// Pemasukan diberi tanda plus, biar gak kebaca sebagai pengeluaran.
function DaftarTransaksi({ data }: { data: TransaksiLaporan[] }) {
  return (
    <table className="lp-tabel lp-tabel-daftar">
      <thead>
        <tr>
          <th scope="col" className="lp-utuh">Tanggal</th>
          <th scope="col" className="w-[25%]">Kategori</th>
          <th scope="col">Catatan</th>
          <th scope="col" className="lp-kanan">Jumlah</th>
        </tr>
      </thead>
      <tbody>
        {data.map((t) => (
          <tr key={t.id}>
            <td className="lp-utuh">{formatTanggalPendek(t.date)}</td>
            <td><Kategori nama={namaKategoriTx(t.categories)} type={t.type} /></td>
            <td className="lp-bebas">{t.note}</td>
            <td className="lp-kanan">
              {t.type === 'income' ? '+' : ''}
              {formatRupiah(t.amount)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
