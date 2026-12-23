'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { CategoryChip } from '@/components/ui/CategoryChip';
import { DateChip } from '@/components/ui/DateChip';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { Sheet } from '@/components/ui/Sheet';
import { shiftDay } from '@/lib/format';
import {
  bulanDariTanggal,
  geserBulan,
  urlBulan,
  urlRentang,
} from '@/lib/transaction-range';
import { useTransaksi } from './TransaksiKonteks';
import type { JenisFilter } from './TransaksiKonteks';
import type { Rentang } from '@/lib/transaction-range';

const JENIS = [
  { value: 'semua', label: 'Semua' },
  { value: 'expense', label: 'Pengeluaran' },
  { value: 'income', label: 'Pemasukan' },
];

export type Periode = 'bulan-ini' | 'bulan-lalu' | '30-hari' | 'tanggal';

// Periode yang sedang berlaku, dilihat dari rentang yang aktif.
export function periodeAktif(rentang: Rentang, today: string): Periode {
  const bulanIni = bulanDariTanggal(today);
  if (rentang.mode === 'rentang') {
    return rentang.start === shiftDay(today, -29) && rentang.batas === today
      ? '30-hari'
      : 'tanggal';
  }
  if (rentang.bulan === bulanIni) return 'bulan-ini';
  if (rentang.bulan === geserBulan(bulanIni, -1)) return 'bulan-lalu';
  return 'tanggal';
}

// Tautan buat periode yang tinggal pilih.
function urlPeriode(p: Exclude<Periode, 'tanggal'>, today: string): string {
  if (p === '30-hari') return urlRentang(shiftDay(today, -29), today);
  const bulanIni = bulanDariTanggal(today);
  return urlBulan(p === 'bulan-ini' ? bulanIni : geserBulan(bulanIni, -1));
}

function rentangSah(mulai: string, selesai: string): boolean {
  return mulai !== '' && selesai !== '' && mulai <= selesai;
}

// Chip kategori. Satu kategori saja yang boleh dipilih.
function ChipKategori({
  nilai,
  onPilih,
}: {
  nilai: string | null;
  onPilih: (v: string | null) => void;
}) {
  const { kategori } = useTransaksi();

  return (
    <div role="group" aria-label="Kategori" className="flex flex-wrap gap-2">
      {kategori.map((k) => (
        <CategoryChip
          key={k.id}
          category={k.name}
          type={k.type}
          peran="toggle"
          selected={k.id === nilai}
          onClick={() => onPilih(k.id === nilai ? null : k.id)}
        />
      ))}
    </div>
  );
}

// Chip periode. Nilainya dipegang pemanggil, jadi panel desktop bisa langsung
// menerapkan sedangkan sheet HP menunggu tombol Terapkan.
function ChipPeriode({
  nilai,
  onPilih,
}: {
  nilai: Periode;
  onPilih: (v: Periode) => void;
}) {
  return (
    <div
      role="group"
      aria-label="Periode"
      className="flex flex-wrap items-center gap-2"
    >
      <DateChip
        peran="toggle"
        label="Bulan ini"
        selected={nilai === 'bulan-ini'}
        onClick={() => onPilih('bulan-ini')}
      />
      <DateChip
        peran="toggle"
        label="Bulan lalu"
        selected={nilai === 'bulan-lalu'}
        onClick={() => onPilih('bulan-lalu')}
      />
      <DateChip
        peran="toggle"
        label="30 hari terakhir"
        selected={nilai === '30-hari'}
        onClick={() => onPilih('30-hari')}
      />
      <DateChip
        peran="toggle"
        label="Pilih tanggal"
        icon="kalender"
        selected={nilai === 'tanggal'}
        onClick={() => onPilih('tanggal')}
      />
    </div>
  );
}

// Dua field tanggal buat milih rentang sendiri.
function FieldRentang({
  mulai,
  selesai,
  today,
  onMulai,
  onSelesai,
}: {
  mulai: string;
  selesai: string;
  today: string;
  onMulai: (v: string) => void;
  onSelesai: (v: string) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-2">
      <label className="grid gap-1">
        <span className="text-caption text-fg-muted">Dari</span>
        <input
          type="date"
          value={mulai}
          max={today}
          onChange={(e) => onMulai(e.target.value)}
          className="h-(--control-m) min-w-0 rounded-inner border border-line-strong bg-surface-sunken px-2 text-body text-fg outline-none focus:border-brand focus:ring-1 focus:ring-brand"
        />
      </label>
      <label className="grid gap-1">
        <span className="text-caption text-fg-muted">Sampai</span>
        <input
          type="date"
          value={selesai}
          max={today}
          onChange={(e) => onSelesai(e.target.value)}
          className="h-(--control-m) min-w-0 rounded-inner border border-line-strong bg-surface-sunken px-2 text-body text-fg outline-none focus:border-brand focus:ring-1 focus:ring-brand"
        />
      </label>
    </div>
  );
}

// Panel filter desktop: langsung berlaku dan nempel waktu discroll.
export function TransaksiFilterPanel() {
  const { kategoriId, setKategoriId, aturUlangFilter, rentang, today } =
    useTransaksi();
  const router = useRouter();

  const [tanggal, setTanggal] = useState({
    mulai: rentang.start,
    selesai: rentang.end,
  });
  // Field tanggal dibuka dari chip, rentangnya sendiri belum berubah.
  const [pilihTanggal, setPilihTanggal] = useState(false);

  // Rentang di URL ganti: isi field ikut yang baru.
  const [rentangLama, setRentangLama] = useState(rentang);
  if (
    rentangLama.mode !== rentang.mode ||
    rentangLama.start !== rentang.start ||
    rentangLama.end !== rentang.end
  ) {
    setRentangLama(rentang);
    setTanggal({ mulai: rentang.start, selesai: rentang.end });
    setPilihTanggal(false);
  }

  const berlaku = periodeAktif(rentang, today);
  const aktif = pilihTanggal ? 'tanggal' : berlaku;

  const pilihPeriode = (p: Periode) => {
    setPilihTanggal(p === 'tanggal');
    if (p !== 'tanggal' && p !== berlaku) {
      router.push(urlPeriode(p, today), { scroll: false });
    }
  };

  const terapkanRentang = () => {
    router.push(urlRentang(tanggal.mulai, tanggal.selesai), { scroll: false });
  };

  const aturUlang = () => {
    aturUlangFilter();
    pilihPeriode('bulan-ini');
  };

  return (
    <Card
      className="k-trx-filter"
      title="Filter"
      action={
        <Button
          variant="ghost"
          size="s"
          className="-mr-3"
          onClick={aturUlang}
        >
          Atur ulang
        </Button>
      }
    >
      <div className="grid gap-5">
        <div className="grid gap-2">
          <span className="text-label text-fg-muted">Kategori</span>
          <ChipKategori
            nilai={kategoriId}
            onPilih={(v) => setKategoriId(v)}
          />
        </div>

        <div className="grid gap-2">
          <span className="text-label text-fg-muted">Periode</span>
          <ChipPeriode nilai={aktif} onPilih={pilihPeriode} />
          {aktif === 'tanggal' ? (
            <>
              <FieldRentang
                mulai={tanggal.mulai}
                selesai={tanggal.selesai}
                today={today}
                onMulai={(v) => setTanggal((t) => ({ ...t, mulai: v }))}
                onSelesai={(v) => setTanggal((t) => ({ ...t, selesai: v }))}
              />
              <Button
                variant="secondary"
                size="s"
                disabled={!rentangSah(tanggal.mulai, tanggal.selesai)}
                onClick={terapkanRentang}
              >
                Terapkan rentang
              </Button>
            </>
          ) : null}
        </div>
      </div>
    </Card>
  );
}

// Sheet filter HP. Perubahan baru berlaku waktu tombol Terapkan ditekan.
export function TransaksiFilterSheet() {
  const {
    sheetFilter,
    setSheetFilter,
    jenis,
    setJenis,
    kategoriId,
    setKategoriId,
    rentang,
    today,
  } = useTransaksi();
  const router = useRouter();

  // Salinan sementara, jadi perubahan di sheet belum mengubah daftar.
  const [sJenis, setSJenis] = useState<JenisFilter>(jenis);
  const [sKategori, setSKategori] = useState<string | null>(kategoriId);
  const [sPeriode, setSPeriode] = useState<Periode>(
    periodeAktif(rentang, today),
  );
  const [sMulai, setSMulai] = useState(rentang.start);
  const [sSelesai, setSSelesai] = useState(rentang.end);

  // Sheet yang baru dibuka ikut state yang berlaku sekarang.
  const [terbuka, setTerbuka] = useState(false);
  if (sheetFilter && !terbuka) {
    setTerbuka(true);
    setSJenis(jenis);
    setSKategori(kategoriId);
    setSPeriode(periodeAktif(rentang, today));
    setSMulai(rentang.start);
    setSSelesai(rentang.end);
  }
  if (!sheetFilter && terbuka) setTerbuka(false);

  const terapkan = () => {
    setJenis(sJenis);
    setKategoriId(sKategori);

    // Pindah alamat cuma kalau periodenya beneran ganti.
    if (sPeriode === 'tanggal') {
      if (sMulai !== rentang.start || sSelesai !== rentang.end) {
        router.push(urlRentang(sMulai, sSelesai), { scroll: false });
      }
    } else if (sPeriode !== periodeAktif(rentang, today)) {
      router.push(urlPeriode(sPeriode, today), { scroll: false });
    }

    setSheetFilter(false);
  };

  // Cuma pilihan di dalam sheet. Yang di luar baru berubah lewat Terapkan.
  const aturUlang = () => {
    setSJenis('semua');
    setSKategori(null);
    setSPeriode('bulan-ini');
  };

  return (
    <Sheet
      open={sheetFilter}
      onClose={() => setSheetFilter(false)}
      title="Filter"
      variant="sheet"
      footer={
        <div className="flex gap-2">
          <Button
            variant="secondary"
            size="l"
            className="flex-1"
            onClick={aturUlang}
          >
            Atur ulang
          </Button>
          <Button
            variant="primary"
            size="l"
            className="flex-2"
            disabled={sPeriode === 'tanggal' && !rentangSah(sMulai, sSelesai)}
            onClick={terapkan}
          >
            Terapkan
          </Button>
        </div>
      }
    >
      <div className="grid gap-5">
        <div className="grid gap-2">
          <span className="text-label text-fg-muted">Jenis</span>
          <SegmentedControl
            options={JENIS}
            value={sJenis}
            onChange={(v) => setSJenis(v as JenisFilter)}
            label="Jenis transaksi"
          />
        </div>

        <div className="grid gap-2">
          <span className="text-label text-fg-muted">Kategori</span>
          <ChipKategori nilai={sKategori} onPilih={setSKategori} />
        </div>

        <div className="grid gap-2">
          <span className="text-label text-fg-muted">Periode</span>
          <ChipPeriode nilai={sPeriode} onPilih={setSPeriode} />
          {sPeriode === 'tanggal' ? (
            <FieldRentang
              mulai={sMulai}
              selesai={sSelesai}
              today={today}
              onMulai={setSMulai}
              onSelesai={setSSelesai}
            />
          ) : null}
        </div>
      </div>
    </Sheet>
  );
}
