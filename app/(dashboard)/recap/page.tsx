import { createClient } from '@/lib/supabase/server';
import { bulanDariTanggal } from '@/lib/transaction-range';
import { getToday } from '@/lib/date';
import { bulanRekapValid } from '@/lib/recap';
import { ambilRekap } from '@/lib/recap-data';
import { RekapHalaman } from '@/components/recap/RekapHalaman';

export const metadata = { title: 'Rekap' };

async function ambilData(month: string, today: string) {
  try {
    return await ambilRekap(await createClient(), month, today);
  } catch (err) {
    console.error('Gagal memuat halaman rekap', err);
    return null;
  }
}

// Render awal di server. Sesudahnya ganti bulan lewat /api/recap, tapi
// alamatnya tetap memuat ?month= biar bisa dimuat ulang atau dibagikan.
export default async function RecapPage({ searchParams }: PageProps<'/recap'>) {
  const { month } = await searchParams;
  const today = getToday();
  const bulan =
    typeof month === 'string' && bulanRekapValid(month, today)
      ? month
      : bulanDariTanggal(today);

  const rekap = await ambilData(bulan, today);

  if (!rekap) {
    return (
      <div className="px-4 py-4 md:px-8 md:pt-8 md:pb-12">
        <p role="alert" className="text-body text-expense">
          Gagal memuat data. Coba muat ulang halaman.
        </p>
      </div>
    );
  }

  return <RekapHalaman awal={rekap} today={today} />;
}
