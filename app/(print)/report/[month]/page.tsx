import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { LembarLaporan } from '@/components/report/LembarLaporan';
import { TombolLaporan } from '@/components/report/TombolLaporan';
import { isDemoUser } from '@/lib/auth';
import { buildBudgetOverview } from '@/lib/budget';
import { ambilAnggaran } from '@/lib/budget-data';
import { getToday } from '@/lib/date';
import { formatBulanTahunPanjang } from '@/lib/format';
import { bulanRekapValid } from '@/lib/recap';
import { ambilRekap } from '@/lib/recap-data';
import { ambilTransaksiBulan } from '@/lib/report-data';
import { createClient } from '@/lib/supabase/server';
import { bulanDariTanggal } from '@/lib/transaction-range';

// Judul halaman jadi nama file waktu disimpan sebagai PDF.
export async function generateMetadata({
  params,
}: PageProps<'/report/[month]'>): Promise<Metadata> {
  const { month } = await params;
  if (!bulanRekapValid(month, getToday())) {
    return { title: 'Laporan tidak ditemukan' };
  }
  return {
    title: { absolute: `Laporan Keuangan ${formatBulanTahunPanjang(month)}` },
  };
}

type Supabase = Awaited<ReturnType<typeof createClient>>;

async function ambilData(supabase: Supabase, month: string, today: string) {
  try {
    const [rekap, transaksi, anggaran] = await Promise.all([
      ambilRekap(supabase, month, today),
      ambilTransaksiBulan(supabase, month),
      month === bulanDariTanggal(today) ? ambilAnggaran(supabase, today) : null,
    ]);
    return {
      rekap,
      transaksi,
      anggaran: anggaran && buildBudgetOverview({ ...anggaran, today }),
    };
  } catch (err) {
    console.error('Gagal memuat laporan', err);
    return null;
  }
}

export default async function ReportPage({
  params,
}: PageProps<'/report/[month]'>) {
  const { month } = await params;
  const today = getToday();
  if (!bulanRekapValid(month, today)) notFound();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const data = await ambilData(supabase, month, today);

  if (!data) {
    return (
      <p role="alert" className="text-body text-expense">
        Gagal memuat laporan. Coba muat ulang halaman.
      </p>
    );
  }

  const dihitung = data.transaksi.filter((t) => t.date <= today);

  return (
    <>
      <TombolLaporan month={month} />
      <LembarLaporan
        akun={isDemoUser(user) ? 'Akun demo' : (user?.email ?? '')}
        today={today}
        rekap={data.rekap}
        anggaran={data.anggaran}
        transaksi={dihitung}
        belumDihitung={data.transaksi.length - dihitung.length}
      />
    </>
  );
}
