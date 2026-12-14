'use client';

import { createContext, useContext, useMemo, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { useFormStatus } from 'react-dom';
import { logout } from '@/app/(dashboard)/actions';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Sheet } from '@/components/ui/Sheet';

type AccountValue = {
  /** Buka sheet atau dialog akun. */
  openAccount: () => void;
};

const AccountContext = createContext<AccountValue | null>(null);

export function useAccount(): AccountValue {
  const ctx = useContext(AccountContext);
  if (!ctx) {
    throw new Error('useAccount harus dipakai di dalam AccountSheetProvider');
  }
  return ctx;
}

// Satu provider buat dua pemicu: avatar di header HP dan baris akun di sidebar.
export function AccountSheetProvider({
  email,
  children,
}: {
  email: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const value = useMemo(() => ({ openAccount: () => setOpen(true) }), []);

  return (
    <AccountContext.Provider value={value}>
      {children}
      <AccountSheet
        open={open}
        onClose={() => setOpen(false)}
        email={email}
      />
    </AccountContext.Provider>
  );
}

// Isi akun: di HP sheet dari bawah, di desktop dialog di tengah.
export function AccountSheet({
  open,
  onClose,
  email,
}: {
  open: boolean;
  onClose: () => void;
  email: string;
}) {
  return (
    <Sheet open={open} onClose={onClose} title="Akun" variant="auto">
      <div className="grid gap-5">
        <div
          className="acc-enter flex min-w-0 items-center gap-3"
          style={{ '--i': 0 } as CSSProperties}
        >
          <Avatar email={email} size={44} />
          <div className="grid min-w-0 gap-0.5">
            <span
              className="truncate text-body-strong text-fg"
              title={email}
            >
              {email}
            </span>
            <span className="text-label text-fg-muted">Masuk dengan email</span>
          </div>
        </div>

        {/* Baris Pasang diisi di langkah Akun. */}

        <div className="acc-enter" style={{ '--i': 2 } as CSSProperties}>
          <form action={logout}>
            <KeluarButton />
          </form>
        </div>
      </div>
    </Sheet>
  );
}

// Status form cuma bisa dibaca dari anak form-nya.
function KeluarButton() {
  const { pending } = useFormStatus();

  return (
    <Button
      type="submit"
      variant="secondary"
      size="l"
      icon="keluar"
      block
      loading={pending}
    >
      Keluar
    </Button>
  );
}
