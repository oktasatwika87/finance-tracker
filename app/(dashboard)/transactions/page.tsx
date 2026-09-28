import { createClient } from '@/lib/supabase/server';
import { TransactionsView } from '@/components/transactions/TransactionsView';
import { getToday } from '@/lib/date';

// Server component: query langsung ke Supabase (gak lewat API sendiri)
// untuk ambil transaksi user + daftar kategori. RLS otomatis filter
// ke data milik user yang sedang login. Kategori mencakup global
// (user_id IS NULL) + milik sendiri.
export default async function TransactionsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const [transactionsResult, categoriesResult] = await Promise.all([
    supabase
      .from('transactions')
      .select('id, user_id, amount, type, category_id, note, date, created_at, categories(name)')
      .order('date', { ascending: false })
      .order('created_at', { ascending: false }),
    supabase
      .from('categories')
      .select('id, name, type')
      .order('name', { ascending: true }),
  ]);

  return (
    <div className="px-4 md:px-6 py-5 md:py-6 max-w-[1100px] mx-auto">
      <h1 className="mt-0 mb-1 text-[22px] font-semibold tracking-tight">
        Transaksi
      </h1>
      <p className="mt-0 mb-5 text-sm text-fg-muted">{user?.email}</p>

      {transactionsResult.error && (
        <p className="text-expense text-sm" role="alert">
          Gagal memuat transaksi: {transactionsResult.error.message}
        </p>
      )}
      {categoriesResult.error && (
        <p className="text-expense text-sm" role="alert">
          Gagal memuat kategori: {categoriesResult.error.message}
        </p>
      )}

      <TransactionsView
        initialTransactions={transactionsResult.data ?? []}
        categories={categoriesResult.data ?? []}
        today={getToday()}
      />
    </div>
  );
}
