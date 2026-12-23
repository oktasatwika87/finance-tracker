import { createClient } from '@/lib/supabase/server';
import { AppHeader } from '@/components/layout/AppHeader';
import { BottomNav } from '@/components/layout/BottomNav';
import { Sidebar } from '@/components/layout/Sidebar';
import { AccountSheetProvider } from '@/components/layout/AccountSheet';
import { NavDirectionProvider } from '@/components/layout/NavDirection';
import { TransactionSheetProvider } from '@/components/transactions/TransactionSheetContext';
import { ToastProvider, Toaster } from '@/components/ui/Toast';
import { isDemoUser } from '@/lib/auth';
import { getToday } from '@/lib/date';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const email = user?.email ?? '';
  const isDemo = isDemoUser(user);

  // Kategori buat sheet transaksi. Diambil sekali di sini, bukan tiap
  // kali sheet dibuka. RLS otomatis batasin ke global + milik sendiri.
  const { data: kategori } = await supabase
    .from('categories')
    .select('id, name, type')
    .order('name', { ascending: true });

  return (
    <ToastProvider>
      <TransactionSheetProvider
        categories={kategori ?? []}
        today={getToday()}
      >
        <NavDirectionProvider>
          <AccountSheetProvider email={email} isDemo={isDemo}>
            <div className="flex min-h-dvh bg-canvas md:items-start">
              <Sidebar email={email} isDemo={isDemo} />

              <div className="flex min-w-0 flex-1 flex-col">
                <AppHeader email={email} isDemo={isDemo} />

                {/* Isi yang masuk dari kanan sempat lewat tepi layar. Dipotong
                    pakai clip, bukan hidden, biar header tanggal tetap nempel. */}
                <main className="min-w-0 flex-1 overflow-x-clip pb-[calc(5rem+env(safe-area-inset-bottom))] md:pb-8">
                  <div className="mx-auto grid w-full max-w-(--content-max) grid-cols-[minmax(0,1fr)] [&>*]:min-w-0">
                    {children}
                  </div>
                </main>

                <BottomNav />
              </div>
            </div>

            <Toaster className="md:left-auto md:right-6 md:bottom-6 md:w-[360px]" />
          </AccountSheetProvider>
        </NavDirectionProvider>
      </TransactionSheetProvider>
    </ToastProvider>
  );
}
