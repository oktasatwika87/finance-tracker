'use client';

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { cn } from '@/lib/cn';
import { DUR, exit as keluar, snappy } from '@/lib/motion';
import { usePrefersReducedMotion } from '@/lib/use-prefers-reduced-motion';
import { Button } from './Button';
import { Icon, type IconName } from './Icon';

export type ToastTone = 'brand' | 'warning';

export type ToastAction = {
  label: string;
  icon?: IconName;
  onClick?: () => void;
};

export type ToastItem = {
  id: number;
  message: string;
  icon?: IconName;
  tone?: ToastTone;
  action?: ToastAction;
  /** ms; 0 = tidak hilang sendiri. Bawaan 5000. */
  duration?: number;
  /** Ikonnya bergetar sekali setelah toast diam. */
  getar?: boolean;
  /** Dipanggil sekali kalau toast habis dengan sendirinya. */
  onTimeout?: () => void;
};

export type ToastInput = Omit<ToastItem, 'id'>;

type ToastContextValue = {
  toasts: ToastItem[];
  /** Menambah toast, mengembalikan id-nya. */
  push: (toast: ToastInput) => number;
  /** Menghapus toast sebelum waktunya habis. onTimeout tidak dipanggil. */
  dismiss: (id: number) => void;
  /** Dipakai komponen Toast: menutup dengan alasannya. */
  tutup: (id: number, reason: 'timeout' | 'action') => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

// Maksimal tiga toast yang tampil. Yang keempat otomatis dibuang.
const MAKS = 3;

let urut = 0;

export function ToastProvider({ children }: { children?: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  // Penanda toast yang sudah selesai, supaya onTimeout cuma kepanggil sekali.
  const selesai = useRef(new Set<number>());
  const daftar = useRef<ToastItem[]>([]);

  const ganti = useCallback((list: ToastItem[]) => {
    daftar.current = list;
    setToasts(list);
  }, []);

  const push = useCallback(
    (toast: ToastInput) => {
      urut += 1;
      const id = urut;
      const baru: ToastItem = { duration: DUR.undo, ...toast, id };
      const next = [...daftar.current, baru];
      // Toast yang tergusur karena kelebihan juga dihitung habis waktunya.
      const kebuang = next.slice(0, Math.max(0, next.length - MAKS));
      for (const t of kebuang) {
        if (!selesai.current.has(t.id)) {
          selesai.current.add(t.id);
          t.onTimeout?.();
        }
      }
      ganti(next.slice(-MAKS));
      return id;
    },
    [ganti],
  );

  // Dismiss dari luar tidak memanggil onTimeout.
  const dismiss = useCallback(
    (id: number) => {
      selesai.current.add(id);
      ganti(daftar.current.filter((t) => t.id !== id));
    },
    [ganti],
  );

  const tutup = useCallback(
    (id: number, reason: 'timeout' | 'action') => {
      if (selesai.current.has(id)) return;
      selesai.current.add(id);
      const t = daftar.current.find((x) => x.id === id);
      if (reason === 'timeout') t?.onTimeout?.();
      ganti(daftar.current.filter((x) => x.id !== id));
    },
    [ganti],
  );

  const value = useMemo(
    () => ({ toasts, push, dismiss, tutup }),
    [toasts, push, dismiss, tutup],
  );

  return (
    <ToastContext.Provider value={value}>{children}</ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast harus dipakai di dalam ToastProvider');
  return ctx;
}

type ToasterProps = {
  /** mobile: di atas bottom nav. desktop: kanan bawah. */
  placement?: 'mobile' | 'desktop';
  /** Posisi absolute di dalam induknya, bukan menempel layar. */
  contained?: boolean;
  /** Tambahan kelas, buat geser posisi toast sesuai layar. */
  className?: string;
};

export function Toaster({
  placement = 'mobile',
  contained = false,
  className,
}: ToasterProps) {
  const { toasts, tutup } = useToast();

  return (
    <div
      role="region"
      aria-label="Notifikasi"
      aria-live="polite"
      className={cn(
        'z-(--z-toast) grid gap-2',
        contained ? 'absolute' : 'fixed',
        placement === 'mobile'
          ? 'inset-x-4 bottom-[calc(var(--nav-h)+env(safe-area-inset-bottom)+12px)]'
          : 'right-6 bottom-6 w-[360px]',
        className,
      )}
    >
      <AnimatePresence initial={false}>
        {toasts.map((t) => (
          <Toast key={t.id} toast={t} onTutup={tutup} />
        ))}
      </AnimatePresence>
    </div>
  );
}

type ToastProps = {
  toast: ToastItem;
  onTutup: (id: number, reason: 'timeout' | 'action') => void;
};

function Toast({ toast, onTutup }: ToastProps) {
  const kurang = usePrefersReducedMotion();

  return (
    <motion.div
      layout={kurang ? false : 'position'}
      role="status"
      initial={kurang ? { opacity: 0 } : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={
        kurang
          ? { opacity: 0, transition: keluar }
          : { opacity: 0, y: 12, transition: keluar }
      }
      transition={snappy}
      className="k-toast pointer-events-auto relative flex min-h-[52px] items-center gap-3 overflow-hidden rounded-control border border-line-strong bg-surface-high px-4 py-2 text-fg"
    >
      {toast.icon ? (
        <Icon
          name={toast.icon}
          size={20}
          className={cn(
            'shrink-0',
            toast.tone === 'warning' ? 'text-warning' : 'text-brand',
            toast.getar && 'k-getar-ikon',
          )}
        />
      ) : null}

      <span className="min-w-0 flex-1 text-body">{toast.message}</span>

      {toast.action ? (
        <Button
          variant="ghost"
          size="s"
          icon={toast.action.icon}
          onClick={() => {
            toast.action?.onClick?.();
            onTutup(toast.id, 'action');
          }}
        >
          <span className="text-brand">{toast.action.label}</span>
        </Button>
      ) : null}

      {toast.duration && toast.duration > 0 ? (
        <span
          aria-hidden
          className="k-countdown absolute inset-x-0 bottom-0 h-0.5 bg-brand"
          style={{ '--dur': `${toast.duration}ms` } as CSSProperties}
          onAnimationEnd={() => onTutup(toast.id, 'timeout')}
        />
      ) : null}
    </motion.div>
  );
}
