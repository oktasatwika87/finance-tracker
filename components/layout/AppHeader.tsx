'use client';

import { Avatar } from '@/components/ui/Avatar';
import { useAccount } from './AccountSheet';

// Header HP: wordmark di kiri, tombol akun berisi inisial email di kanan.
export function AppHeader({
  email,
  isDemo = false,
}: {
  email: string;
  isDemo?: boolean;
}) {
  const { openAccount } = useAccount();

  return (
    <header className="sticky top-0 z-(--z-nav) flex h-(--header-h) items-center justify-between border-b border-line bg-canvas pl-4 pr-2 md:hidden">
      <span className="text-[18px] font-bold leading-6 tracking-[-0.01em] text-fg">
        Keuanganku
      </span>
      <button
        type="button"
        onClick={openAccount}
        aria-label={isDemo ? 'Akun demo' : `Akun ${email}`}
        aria-haspopup="dialog"
        className="grid h-(--control-m) w-(--control-m) place-items-center rounded-full transition-[scale_var(--spring-snappy-dur)_var(--spring-snappy)] active:scale-(--press-scale)"
      >
        <Avatar email={email} demo={isDemo} />
      </button>
    </header>
  );
}
