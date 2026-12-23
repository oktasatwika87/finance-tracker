import { AnggaranHalaman } from '@/components/budgets/AnggaranHalaman';
import { ambilAnggaran } from '@/lib/budget-data';
import { getToday } from '@/lib/date';
import { createClient } from '@/lib/supabase/server';

export const metadata = { title: 'Anggaran' };

async function ambilData(today: string) {
  // Di luar try, soalnya Next pakai error dari cookies() buat tahu halaman
  // ini gak bisa dirender waktu build.
  const supabase = await createClient();
  try {
    return await ambilAnggaran(supabase, today);
  } catch (err) {
    console.error('Gagal memuat halaman anggaran', err);
    return null;
  }
}

export default async function BudgetsPage() {
  const today = getToday();
  const data = await ambilData(today);

  if (!data) {
    return (
      <div className="px-4 py-4 md:px-8 md:pt-6 md:pb-12">
        <p role="alert" className="text-body text-expense">
          Gagal memuat data. Coba muat ulang halaman.
        </p>
      </div>
    );
  }

  return <AnggaranHalaman data={data} today={today} />;
}
