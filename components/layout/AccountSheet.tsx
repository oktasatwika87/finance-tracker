'use client';

import {
  createContext,
  useActionState,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { logout } from '@/app/(dashboard)/actions';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { Sheet } from '@/components/ui/Sheet';
import { useToast } from '@/components/ui/Toast';
import { DUR, exit as keluarCepat, smooth } from '@/lib/motion';
import { useInstallPrompt, useSaatTerpasang } from '@/lib/use-install-prompt';
import { usePrefersReducedMotion } from '@/lib/use-prefers-reduced-motion';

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
  isDemo = false,
  children,
}: {
  email: string;
  isDemo?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const value = useMemo(() => ({ openAccount: () => setOpen(true) }), []);

  const { push } = useToast();
  useSaatTerpasang(
    useCallback(() => {
      push({ message: 'Keuanganku sudah terpasang.', icon: 'centang' });
    }, [push]),
  );

  return (
    <AccountContext.Provider value={value}>
      {children}
      <AccountSheet
        open={open}
        onClose={() => setOpen(false)}
        email={email}
        isDemo={isDemo}
      />
    </AccountContext.Provider>
  );
}

// Isi akun: di HP sheet dari bawah, di desktop dialog di tengah.
export function AccountSheet({
  open,
  onClose,
  email,
  isDemo = false,
}: {
  open: boolean;
  onClose: () => void;
  email: string;
  isDemo?: boolean;
}) {
  const [, aksiKeluar, keluar] = useActionState(logout, undefined);
  const nama = isDemo ? 'Akun demo' : email;

  return (
    <Sheet open={open} onClose={onClose} title="Akun" variant="auto">
      <div
        className="acc-enter mb-5 flex min-w-0 items-center gap-3"
        style={{ '--i': 0 } as CSSProperties}
      >
        <Avatar email={email} demo={isDemo} size={44} />
        <div className="grid min-w-0 gap-0.5">
          <span className="truncate text-body-strong text-fg" title={nama}>
            {nama}
          </span>
          <span className="text-label text-fg-muted">
            {isDemo
              ? 'Data contoh, dihapus otomatis 7 hari setelah dibuat'
              : 'Masuk dengan email'}
          </span>
        </div>
      </div>

      <BarisPasang disabled={keluar} />

      <div className="acc-enter" style={{ '--i': 2 } as CSSProperties}>
        <form action={aksiKeluar}>
          <Button
            type="submit"
            variant="secondary"
            size="l"
            icon="keluar"
            block
            loading={keluar}
            aria-describedby={isDemo ? 'demo-keluar' : undefined}
          >
            Keluar
          </Button>
        </form>
        {isDemo ? (
          <p
            id="demo-keluar"
            className="mt-2 text-center text-label text-fg-muted"
          >
            Setelah keluar, data demo ini tidak bisa dibuka lagi.
          </p>
        ) : null}
      </div>
    </Sheet>
  );
}

const PASANG = {
  'layar-utama': {
    judul: 'Pasang di layar utama',
    isi: 'Buka Keuanganku langsung dari layar utama, seperti aplikasi lain.',
    tombol: true,
  },
  komputer: {
    judul: 'Pasang di komputer',
    isi: 'Buka Keuanganku di jendela sendiri, tanpa tab browser.',
    tombol: true,
  },
  'petunjuk-ios': {
    judul: 'Pasang di layar utama',
    isi: 'Di Safari, ketuk Bagikan, lalu pilih Tambah ke Layar Utama.',
    tombol: false,
  },
};

// Gak dirender kalau sudah terpasang atau browsernya gak bisa memasang.
function BarisPasang({ disabled }: { disabled: boolean }) {
  const { status, pasang } = useInstallPrompt();
  const kurang = usePrefersReducedMotion();
  const teks =
    status === 'belum-tahu' || status === 'terpasang' ? null : PASANG[status];

  return (
    <AnimatePresence initial={false}>
      {teks ? (
        // Barisnya hilang dulu, baru tingginya nutup. Pakai height karena
        // tinggi sheet ikut berubah, transform doang bakal bikin loncat.
        <motion.div
          key="pasang"
          exit={
            kurang
              ? { opacity: 0, transition: keluarCepat }
              : {
                  height: 0,
                  transition: { ...smooth, delay: DUR.fast / 1000 },
                }
          }
        >
          <motion.div
            exit={
              kurang
                ? undefined
                : { opacity: 0, scale: 0.96, transition: keluarCepat }
            }
            className="pb-5"
          >
            <div
              className="acc-enter grid grid-cols-[20px_minmax(0,1fr)_auto] items-center gap-x-3 rounded-control border border-line-strong p-4"
              style={{ '--i': 1 } as CSSProperties}
            >
              <Icon name="beranda" size={20} className="text-fg-muted" />
              <div className="grid min-w-0 gap-0.5">
                <span className="text-body-strong text-fg">{teks.judul}</span>
                <span className="text-label text-fg-muted">{teks.isi}</span>
              </div>
              {teks.tombol ? (
                <Button
                  variant="secondary"
                  size="s"
                  disabled={disabled}
                  onClick={pasang}
                >
                  Pasang
                </Button>
              ) : null}
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
