import { createClient } from '@/lib/supabase/server';
import { TransactionsView } from '@/components/transactions/TransactionsView';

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
    <div style={{ padding: 24 }}>
      <h1 style={{ marginTop: 0 }}>Transaksi ({user?.email})</h1>

      {transactionsResult.error && (
        <p style={{ color: 'crimson' }}>
          Gagal memuat transaksi: {transactionsResult.error.message}
        </p>
      )}
      {categoriesResult.error && (
        <p style={{ color: 'crimson' }}>
          Gagal memuat kategori: {categoriesResult.error.message}
        </p>
      )}

      <TransactionsView
        initialTransactions={transactionsResult.data ?? []}
        categories={categoriesResult.data ?? []}
      />
    </div>
  );
}
