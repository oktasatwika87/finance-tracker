import { createClient } from '@/lib/supabase/server';
import { AppHeader } from '@/components/layout/AppHeader';
import { BottomNav } from '@/components/layout/BottomNav';
import { Sidebar } from '@/components/layout/Sidebar';
import { AccountSheetProvider } from '@/components/layout/AccountSheet';
import { NavDirectionProvider } from '@/components/layout/NavDirection';
import { TransactionSheetProvider } from '@/components/transactions/TransactionSheetContext';
import { ToastProvider, Toaster } from '@/components/ui/Toast';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const email = user?.email ?? '';

  return (
    <ToastProvider>
      <TransactionSheetProvider>
        <NavDirectionProvider>
          <AccountSheetProvider email={email}>
            <div className="flex min-h-dvh bg-canvas md:items-start">
              <Sidebar email={email} />

              <div className="flex min-w-0 flex-1 flex-col">
                <AppHeader email={email} />

                <main className="min-w-0 flex-1 pb-[calc(5rem+env(safe-area-inset-bottom))] md:pb-8">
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
