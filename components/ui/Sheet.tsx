'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { AnimatePresence, motion, useDragControls } from 'motion/react';
import type { PanInfo, TargetAndTransition } from 'motion/react';
import { cn } from '@/lib/cn';
import { DUR, easeIn, easeOut, smooth } from '@/lib/motion';
import { usePrefersReducedMotion } from '@/lib/use-prefers-reduced-motion';
import { IconButton } from './IconButton';

export type SheetVariant = 'auto' | 'sheet' | 'dialog';

export type SheetProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  children?: ReactNode;
  footer?: ReactNode;
  /** auto: sheet di bawah 768px, dialog di atasnya. */
  variant?: SheetVariant;
  /** Fungsi yang mengembalikan kotak pemicu; kalau ada, sheet ber-morph dari situ. */
  origin?: () => DOMRect | null;
  /** Id elemen yang dipakai buat fokus pas sheet dibuka. */
  focusId?: string;
};

const FOKUSABLE =
  'button:not([disabled]), [href], input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

// Sudut radius panel: atas saja buat sheet, semua sudut buat dialog.
const RADIUS_SHEET = '20px 20px 0px 0px / 20px 20px 0px 0px';
const RADIUS_DIALOG = '20px 20px 20px 20px / 20px 20px 20px 20px';

// Tahanannya saat sheet ditarik ke atas.
const KARET = 0.2;
// Tutup kalau lewat seperempat tinggi sheet atau dilepas dengan kecepatan tinggi.
const AMBANG_TINGGI = 0.25;
const AMBANG_KECEPATAN = 500; // piksel per detik
const DUR_TUTUP = 0.22;

type Target = TargetAndTransition;

// Ambil angka dari token CSS, biar batas geser sama dengan desain.
function tokenNumber(name: string, fallback: number): number {
  if (typeof window === 'undefined') return fallback;
  const raw = getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim();
  const n = Number.parseFloat(raw);
  return Number.isFinite(n) ? n : fallback;
}

// Lapisan di atas halaman: bottom sheet di HP, dialog 480px di desktop.
// Aria, fokus, Esc, dan kunci scroll dari Radix; geraknya dari Motion.
export function Sheet({
  open,
  onClose,
  title,
  children,
  footer,
  variant = 'auto',
  origin,
  focusId,
}: SheetProps) {
  const kurang = usePrefersReducedMotion();
  const [desktop, setDesktop] = useState(false);
  const [target, setTarget] = useState<Target | null>(null);
  const [tinggi, setTinggi] = useState(0);

  const panelRef = useRef<HTMLDivElement>(null);
  const isiRef = useRef<HTMLDivElement>(null);
  const badanRef = useRef<HTMLDivElement>(null);
  const pemicuRef = useRef<HTMLElement | null>(null);

  const kontrol = useDragControls();
  const mode = variant === 'auto' ? (desktop ? 'dialog' : 'sheet') : variant;

  // Padding bawah sheet ikut safe area, biar tidak tertutup garis navigasi HP.
  const bawah =
    mode === 'sheet'
      ? 'pb-[calc(env(safe-area-inset-bottom)+1.25rem)]'
      : 'pb-5';

  // Batas lebar HP dan desktop menentukan sheet atau dialog.
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const set = () => setDesktop(mq.matches);
    set();
    mq.addEventListener('change', set);
    return () => mq.removeEventListener('change', set);
  }, []);

  // Fokus pemicu dicatat sebelum Radix memindahkan fokus ke dalam sheet.
  useLayoutEffect(() => {
    if (!open) return;
    pemicuRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
  }, [open]);

  const sudahMasuk = useRef(false);
  const modeMasuk = useRef(mode);

  // Masuk: morph dari pemicu kalau ada, kalau tidak naik dari tepi bawah.
  useLayoutEffect(() => {
    if (!open) {
      sudahMasuk.current = false;
      return;
    }
    const panel = panelRef.current;
    if (!panel) return;

    if (sudahMasuk.current) {
      // Bentuk berubah saat sheet terbuka (mis. layar diputar): langsung
      // ke bentuk akhir, tanpa animasi.
      if (modeMasuk.current !== mode) {
        modeMasuk.current = mode;
        setTarget({
          x: 0,
          y: 0,
          scaleX: 1,
          scaleY: 1,
          borderRadius: mode === 'sheet' ? RADIUS_SHEET : RADIUS_DIALOG,
          opacity: 1,
          transition: { duration: 0 },
        });
      }
      return;
    }
    sudahMasuk.current = true;
    modeMasuk.current = mode;

    const kotak = panel.getBoundingClientRect();
    setTinggi(kotak.height);

    if (kurang) {
      setTarget({
        x: 0,
        y: 0,
        scaleX: 1,
        scaleY: 1,
        borderRadius: mode === 'sheet' ? RADIUS_SHEET : RADIUS_DIALOG,
        opacity: 1,
        transition: { duration: 0 },
      });
      return;
    }

    if (mode === 'dialog') {
      setTarget({ y: 24, opacity: 0, transition: { duration: 0 } });
      requestAnimationFrame(() =>
        setTarget({ y: 0, opacity: 1, transition: smooth }),
      );
      return;
    }

    const asal = origin?.() ?? null;
    if (asal) {
      const sx = asal.width / kotak.width;
      const sy = asal.height / kotak.height;
      const r = (v: number, s: number) => `${(v / s).toFixed(2)}px`;
      setTarget({
        x: asal.left - kotak.left,
        y: asal.top - kotak.top,
        scaleX: sx,
        scaleY: sy,
        borderRadius: `${r(14, sx)} ${r(14, sx)} ${r(14, sx)} ${r(14, sx)} / ${r(14, sy)} ${r(14, sy)} ${r(14, sy)} ${r(14, sy)}`,
        opacity: 1,
        transition: { duration: 0 },
      });
      requestAnimationFrame(() =>
        setTarget({
          x: 0,
          y: 0,
          scaleX: 1,
          scaleY: 1,
          borderRadius: RADIUS_SHEET,
          transition: smooth,
        }),
      );
      return;
    }

    setTarget({ y: kotak.height, opacity: 1, transition: { duration: 0 } });
    requestAnimationFrame(() => setTarget({ y: 0, transition: smooth }));
  }, [open, mode, kurang, origin]);

  // Tinggi sheet selalu diperbarui, jadi animasi keluar memakai tinggi saat itu.
  useEffect(() => {
    const el = panelRef.current;
    if (!open || !el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => setTinggi(el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, [open]);

  const onGeserSelesai = (_e: unknown, info: PanInfo) => {
    const tinggiSheet = panelRef.current?.offsetHeight ?? 0;
    const lewat = info.offset.y > tinggiSheet * AMBANG_TINGGI;
    const lempar = info.velocity.y > AMBANG_KECEPATAN;
    if (lewat || lempar) onClose();
  };

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(v) => {
        if (!v) onClose();
      }}
    >
      <AnimatePresence>
        {open ? (
          <Dialog.Portal key="lapisan" forceMount>
            <Dialog.Overlay asChild forceMount>
              <motion.div
                className="fixed inset-0 z-(--z-sheet) bg-scrim"
                initial={{ opacity: 0 }}
                animate={{
                  opacity: 1,
                  transition: { duration: DUR.smooth / 1000, ease: easeOut },
                }}
                exit={{
                  opacity: 0,
                  transition: { duration: DUR.fast / 1000, ease: easeIn },
                }}
              />
            </Dialog.Overlay>

            <Dialog.Content
              asChild
              forceMount
              aria-describedby={undefined}
              onOpenAutoFocus={(e) => {
                e.preventDefault();
                // Fokus ke elemen yang dituju, kalau tidak ada baru ke field
                // pertama di isi sheet.
                const dituju = focusId
                  ? document.getElementById(focusId)
                  : null;
                const pertama =
                  dituju ??
                  badanRef.current?.querySelector<HTMLElement>(FOKUSABLE) ??
                  isiRef.current?.querySelector<HTMLElement>(FOKUSABLE);
                pertama?.focus({ preventScroll: true });
              }}
              onCloseAutoFocus={(e) => {
                e.preventDefault();
                pemicuRef.current?.focus({ preventScroll: true });
              }}
            >
              <motion.div
                ref={panelRef}
                initial={false}
                animate={target ?? false}
                exit={
                  kurang
                    ? {
                        opacity: 0,
                        transition: { duration: DUR.fast / 1000, ease: easeIn },
                      }
                    : mode === 'sheet'
                      ? {
                          y: tinggi,
                          transition: { duration: DUR_TUTUP, ease: easeIn },
                        }
                      : {
                          y: 12,
                          opacity: 0,
                          transition: { duration: DUR.fast / 1000, ease: easeIn },
                        }
                }
                drag={mode === 'sheet' ? 'y' : false}
                dragControls={kontrol}
                dragListener={false}
                dragConstraints={{ top: 0, bottom: 10000 }}
                dragElastic={tokenNumber('--rubber', KARET)}
                dragSnapToOrigin="y"
                onDragEnd={onGeserSelesai}
                style={{ transformOrigin: '0 0' }}
                className={cn(
                  'fixed z-(--z-sheet) flex flex-col overflow-hidden border border-line bg-surface-raised',
                  mode === 'sheet'
                    ? 'inset-x-0 bottom-0 max-h-[92%] rounded-t-card border-b-0'
                    : 'inset-0 m-auto h-fit w-[var(--dialog-w)] max-w-[calc(100%_-_32px)] max-h-[calc(100%_-_64px)] rounded-card',
                )}
              >
                {/* Lapisan brand di atas panel, memudar 240ms saat morph. */}
                {mode === 'sheet' && origin ? (
                  <motion.span
                    aria-hidden
                    className="pointer-events-none absolute inset-0 z-2 rounded-[inherit] bg-brand"
                    initial={{ opacity: 1 }}
                    animate={{ opacity: 0 }}
                    transition={{ duration: 0.24, ease: easeOut }}
                  />
                ) : null}

                <motion.div
                  ref={isiRef}
                  initial={kurang ? { opacity: 0 } : { y: 12, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{
                    duration: DUR.enter / 1000,
                    ease: easeOut,
                    delay: kurang ? 0 : origin ? 0.14 : 0.06,
                  }}
                  className="flex min-h-0 flex-1 flex-col"
                >
                  {mode === 'sheet' ? (
                    <div
                      aria-hidden
                      onPointerDown={(e) => kontrol.start(e)}
                      className="flex h-6 shrink-0 touch-none items-center justify-center"
                    >
                      <span className="h-1 w-9 rounded-full bg-fg-subtle" />
                    </div>
                  ) : null}

                  <div className="flex shrink-0 items-center justify-between gap-3 py-2 pr-3 pl-5">
                    <Dialog.Title asChild>
                      <h2 className="text-title">{title}</h2>
                    </Dialog.Title>
                    <IconButton icon="tutup" label="Tutup" onClick={() => onClose()} />
                  </div>

                  <div
                    ref={badanRef}
                    className={cn(
                      'min-h-0 flex-1 overflow-auto overscroll-contain px-5 pt-2',
                      footer ? 'pb-5' : bawah,
                    )}
                  >
                    {children}
                  </div>

                  {footer ? (
                    <div
                      className={cn(
                        'shrink-0 border-t border-line px-5 pt-3',
                        bawah,
                      )}
                    >
                      {footer}
                    </div>
                  ) : null}
                </motion.div>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        ) : null}
      </AnimatePresence>
    </Dialog.Root>
  );
}
