import { createClient } from '@/lib/supabase/server';
import { logout } from './actions';
import { Sidebar } from '@/components/layout/Sidebar';
import { BottomNav } from '@/components/layout/BottomNav';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  return (
    <div className="min-h-screen flex flex-col bg-canvas">
      <header className="px-4 py-3 border-b border-line flex justify-between items-center">
        <span className="text-sm text-fg-muted">{user?.email}</span>
        <form action={logout}>
          <button
            type="submit"
            className="text-sm px-3 py-1.5 rounded-[var(--radius-control)] border border-line text-fg-muted hover:text-fg hover:border-line-strong transition-colors"
          >
            Logout
          </button>
        </form>
      </header>
      <div className="flex flex-1 min-h-0">
        <Sidebar />
        <main className="flex-1 pb-[calc(5rem+env(safe-area-inset-bottom))] md:pb-8">{children}</main>
      </div>
      <BottomNav />
    </div>
  );
}
