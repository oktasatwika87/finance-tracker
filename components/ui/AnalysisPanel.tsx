'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { cn } from '@/lib/cn';
import { DUR, easeOut, exit as keluar } from '@/lib/motion';
import { Button } from './Button';
import { Card } from './Card';
import { Icon } from './Icon';
import { Illustration } from './Illustration';

export type AnalysisState =
  | 'idle'
  | 'loading'
  | 'result'
  | 'cached'
  | 'limit'
  | 'insufficient'
  | 'error';

export type AnalysisPanelProps = {
  state: AnalysisState;
  /** Teks polos dari server. Jangan dirender sebagai HTML. */
  text?: string;
  createdLabel?: string;
  period?: string;
  /** currentTxCount dari respons 400. */
  count?: number;
  min?: number;
  limit?: number;
  /** Diisi kalau yang habis jatah semua pengguna, bukan jatah user ini. */
  pesanRamai?: string;
  /** 30 boolean: hari yang punya transaksi, dari lama ke baru. */
  activeDays?: boolean[];
  onAnalyze?: () => void;
  onRetry?: () => void;
};

const TAHAP = [
  'Membaca 30 hari terakhir…',
  'Membandingkan dengan 30 hari sebelumnya…',
  'Menyusun ringkasan…',
];

const KAPTION =
  'Teks dibuat Gemini dari ringkasan transaksimu, bukan dari daftar transaksi mentah.';

// Arah masuk isi panel: catatan batas dan pesan gagal turun, sisanya naik.
// Hasil baru gak ikut, barisnya sudah naik sendiri dari balik mask.
const MASUK_Y: Record<AnalysisState, number> = {
  idle: 12,
  loading: 12,
  result: 0,
  cached: 16,
  limit: -12,
  insufficient: 12,
  error: -8,
};

const masuk = { duration: DUR.smooth / 1000, ease: easeOut };

// Kisi 30 hari: 6 kolom kali 5 baris. Sel terisi brand, sel kosong grid.
function Kisi({
  mode,
  activeDays,
}: {
  mode: 'loading' | 'static';
  activeDays?: boolean[];
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [terlihat, setTerlihat] = useState(true);
  const hari = activeDays ?? Array.from({ length: 30 }, () => false);
  const jumlah = hari.filter(Boolean).length;

  // Memuatnya berhenti kalau panel di luar layar atau tabnya disembunyikan.
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    let diLayar = true;
    const perbarui = () => setTerlihat(diLayar && !document.hidden);

    const io = new IntersectionObserver(([masuk]) => {
      diLayar = masuk.isIntersecting;
      perbarui();
    });
    io.observe(el);

    const onVisibilitas = () => perbarui();
    document.addEventListener('visibilitychange', onVisibilitas);

    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibilitas);
    };
  }, []);

  return (
    <div
      ref={ref}
      role="img"
      aria-label={
        mode === 'loading'
          ? 'Membaca 30 hari terakhir'
          : `${jumlah} dari 30 hari punya transaksi`
      }
      className={cn(
        'k-daygrid',
        mode === 'loading' && 'is-loading',
        !terlihat && 'is-paused',
      )}
    >
      {hari.map((on, i) => (
        <span
          key={i}
          className={cn('k-daygrid__cell', mode !== 'loading' && on && 'is-on')}
          style={{ '--i': i } as CSSProperties}
        />
      ))}
    </div>
  );
}

// Teks tahap berganti tiap 1,6 detik dan berhenti di tahap terakhir.
function TeksTahap() {
  const [i, setI] = useState(0);

  useEffect(() => {
    if (i >= TAHAP.length - 1) return;
    const t = setTimeout(() => setI(i + 1), 1600);
    return () => clearTimeout(t);
  }, [i]);

  return (
    <div className="k-stage" aria-live="polite">
      {i > 0 ? (
        <span
          key={`keluar-${i - 1}`}
          className="k-stage__line is-out"
          aria-hidden="true"
        >
          {TAHAP[i - 1]}
        </span>
      ) : null}
      <span key={`masuk-${i}`} className="k-stage__line is-in">
        {TAHAP[i]}
      </span>
    </div>
  );
}

// Hasil muncul per baris visual. Kalau lebarnya berubah, teks jadi polos.
function HasilTeks({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [baris, setBaris] = useState<string[] | 'polos' | null>(null);
  const lebar = useRef(0);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    lebar.current = el.offsetWidth;
    const kata = Array.from(el.querySelectorAll<HTMLElement>('[data-kata]'));
    const hasil: string[] = [];
    let atas: number | null = null;
    let sekarang = '';

    kata.forEach((k) => {
      const t = k.offsetTop;
      if (atas === null || Math.abs(t - atas) < 2) {
        sekarang += k.textContent ?? '';
        if (atas === null) atas = t;
      } else {
        hasil.push(sekarang.trim());
        sekarang = k.textContent ?? '';
        atas = t;
      }
    });
    if (sekarang.trim()) hasil.push(sekarang.trim());

    setBaris(hasil);
  }, [text]);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return;

    const ro = new ResizeObserver(() => {
      if (Math.abs(el.offsetWidth - lebar.current) > 1) setBaris('polos');
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const kata = text.match(/\S+\s*/g) ?? [];

  return (
    <p ref={ref} className="max-w-[68ch] text-body text-fg">
      {baris === null
        ? kata.map((k, i) => (
            <span key={i} data-kata="true">
              {k}
            </span>
          ))
        : baris === 'polos'
          ? text
          : baris.map((l, i) => (
              <span key={i} className="k-reveal__mask">
                <span
                  className="k-reveal__line"
                  style={{ '--i': i } as CSSProperties}
                >
                  {l}
                </span>
              </span>
            ))}
    </p>
  );
}

// Panel fitur Analisis. Isinya ganti sesuai keadaan permintaan ke server.
export function AnalysisPanel({
  state,
  text = '',
  createdLabel,
  period,
  count = 0,
  min = 8,
  limit = 3,
  pesanRamai,
  activeDays,
  onAnalyze,
  onRetry,
}: AnalysisPanelProps) {
  let meta = null;
  if (state === 'cached') {
    meta = (
      <span className="inline-flex h-7 items-center gap-1.5 rounded-full border border-line-strong px-2.5 text-label text-fg-muted">
        <Icon name="jam" size={16} />
        Tersimpan
      </span>
    );
  }
  if (state === 'limit' && !pesanRamai) {
    meta = (
      <span className="inline-flex h-7 items-center gap-1.5 rounded-full border border-line-strong px-2.5 text-label text-fg-muted tabular-nums">
        {limit}/{limit} hari ini
      </span>
    );
  }

  let isi: ReactNode = null;

  if (state === 'loading') {
    isi = (
      <div className="flex items-center gap-5">
        <Kisi mode="loading" />
        <div className="grid min-w-0 flex-1 gap-1">
          <TeksTahap />
          <p className="text-caption text-fg-muted">Biasanya beberapa detik.</p>
        </div>
      </div>
    );
  } else if (state === 'result') {
    isi = (
      <>
        <HasilTeks text={text} />
        <p className="k-enter text-caption text-fg-muted" style={{ '--i': 4 } as CSSProperties}>
          {period ? `Baru saja · ${period}` : 'Baru saja'}
        </p>
        <p className="text-caption text-fg-muted">{KAPTION}</p>
      </>
    );
  } else if (state === 'cached') {
    isi = (
      <>
        <p className="max-w-[68ch] text-body text-fg">{text}</p>
        <div className="flex items-center gap-3 rounded-control bg-surface-raised p-3 text-caption text-fg-muted">
          <Illustration name="jampasir" size={56} />
          <span>
            Belum ada transaksi baru sejak analisis ini
            {createdLabel ? ` (${createdLabel})` : ''}, jadi hasilnya masih
            sama.
          </span>
        </div>
        <p className="text-caption text-fg-muted">{KAPTION}</p>
      </>
    );
  } else if (state === 'limit') {
    isi = (
      <>
        <div className="flex items-center gap-3 rounded-control bg-surface-raised p-3 text-caption text-fg-muted">
          <Illustration name="jampasir" size={72} />
          <div className="grid min-w-0 flex-1 gap-1">
            <b className="text-body-strong text-fg">
              {pesanRamai ?? `Sudah ${limit} kali hari ini`}
            </b>
            <span>
              {pesanRamai
                ? 'Jatahmu tidak berkurang.'
                : 'Analisis berikutnya bisa dibuat besok.'}
              {text ? ' Hasil terakhir tetap ada di bawah.' : ''}
            </span>
          </div>
        </div>
        {text ? (
          <>
            <p className="max-w-[68ch] text-body text-fg">{text}</p>
            <p className="text-caption text-fg-muted">{KAPTION}</p>
          </>
        ) : null}
      </>
    );
  } else if (state === 'insufficient') {
    isi = (
      <>
        <div className="flex items-center gap-5">
          <Kisi mode="static" activeDays={activeDays} />
          <div className="grid min-w-0 flex-1 gap-1">
            <p className="text-body text-fg-muted">
              <b className="mr-0.5 inline-block overflow-hidden align-bottom text-heading font-semibold tabular-nums text-fg">
                <span key={count} className="k-naik">
                  {count}
                </span>
              </b>
              dari minimal {min} transaksi
            </p>
            <p className="text-caption text-fg-muted">
              Catat {Math.max(0, min - count)} transaksi lagi dalam 30 hari
              terakhir supaya analisisnya punya cukup bahan.
            </p>
          </div>
        </div>
        <p className="grid grid-cols-[20px_minmax(0,1fr)] items-start gap-3 text-caption text-fg">
          <Icon name="info" size={20} />
          <span>Transaksi bertanggal setelah hari ini belum ikut dihitung.</span>
        </p>
        <Button size="l" block icon="analisis" disabled>
          Analisis keuanganku
        </Button>
      </>
    );
  } else if (state === 'error') {
    isi = (
      <>
        <div
          role="alert"
          className="flex items-start gap-3 text-caption text-fg-muted"
        >
          <Icon name="peringatan" size={20} className="mt-0.5 text-warning" />
          <div className="grid min-w-0 flex-1 gap-1">
            <b className="text-body-strong text-fg">Analisis gagal dibuat</b>
            <span>
              Koneksi atau layanannya sedang bermasalah. Coba lagi sebentar lagi.
            </span>
          </div>
        </div>
        <Button variant="secondary" size="m" icon="putar" onClick={onRetry}>
          Coba lagi
        </Button>
      </>
    );
  } else {
    isi = (
      <>
        <p className="text-body text-fg-muted">
          Ringkasan kebiasaan belanjamu selama 30 hari terakhir, dibandingkan
          dengan 30 hari sebelumnya.
        </p>
        <Button size="l" block icon="analisis" onClick={onAnalyze}>
          Analisis keuanganku
        </Button>
        <p className="text-caption text-fg-muted">{KAPTION}</p>
      </>
    );
  }

  return (
    <Card
      className="grid gap-4"
      aria-busy={state === 'loading' || undefined}
    >
      <div className="flex items-center gap-2">
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-soft text-brand">
          <Icon name="analisis" size={18} />
        </span>
        <h2 className="flex-1 text-title">Analisis</h2>
        {meta ? (
          <motion.span
            key={state}
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={masuk}
            className="inline-flex"
          >
            {meta}
          </motion.span>
        ) : null}
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={state}
          initial={
            state === 'result' ? false : { opacity: 0, y: MASUK_Y[state] }
          }
          animate={{ opacity: 1, y: 0, transition: masuk }}
          exit={{
            opacity: 0,
            y: state === 'loading' ? -8 : 8,
            transition: keluar,
          }}
          className="grid gap-4"
        >
          {isi}
        </motion.div>
      </AnimatePresence>
    </Card>
  );
}
