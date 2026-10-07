'use client';

import { Fragment, useEffect, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Sparkles, AlertCircle, RefreshCw, ArrowRight, type LucideIcon } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { snappy } from '@/lib/motion';
import type { Insight } from '@/types';

type Status =
  | 'idle'
  | 'loading'
  | 'success'
  | 'cached'
  | 'too_few_data'
  | 'daily_cap'
  | 'error';

type Props = {
  initialInsight: Insight | null;
};

const LOADING_STAGES = [
  'Membaca transaksi 30 hari terakhir…',
  'Membandingkan dengan periode sebelumnya…',
  'Menyusun insight…',
];

// Reveal per kata — stagger adaptif: total ≤ ~1.6 detik.
function revealStagger(wordCount: number): number {
  return Math.min(35, 1600 / Math.max(1, wordCount));
}

// Plain-text reveal: string di-split jadi span per kata. React auto-escape
// setiap text node, JANGAN pake dangerouslySetInnerHTML karena output
// Gemini dianggap untrusted (note user ikut masuk prompt).
//
// Spasi dipisah sebagai teks node di luar motion.span — kalau diletakkan
// di dalam span inline-block, spasi bisa ditelan whitespace-collapse rule.
function RevealText({ text }: { text: string }) {
  const words = text.split(/\s+/).filter(Boolean);
  const stagger = revealStagger(words.length);

  return (
    <p className="m-0 text-[15px] leading-relaxed text-fg whitespace-pre-wrap">
      <span aria-hidden>
        {words.map((w, i) => (
          <Fragment key={i}>
            <motion.span
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.35,
                delay: i * (stagger / 1000),
                ease: [0.22, 1, 0.36, 1],
              }}
              className="inline-block"
            >
              {w}
            </motion.span>
            {i < words.length - 1 ? ' ' : null}
          </Fragment>
        ))}
      </span>
      {/* Salin utuh untuk screen reader (mode polite). */}
      <span className="sr-only">{text}</span>
    </p>
  );
}

const dateTimeFmt = new Intl.DateTimeFormat('id-ID', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Asia/Jakarta',
});

function relativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return 'baru saja';
  if (minutes < 60) return `${minutes} menit lalu`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} jam lalu`;
  const days = Math.floor(hours / 24);
  return `${days} hari lalu`;
}

export function AIInsightPanel({ initialInsight }: Props) {
  const reducedMotion = useReducedMotion();
  const [insight, setInsight] = useState<Insight | null>(initialInsight);
  const [status, setStatus] = useState<Status>('idle');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  // Tahap loading — naik monoton, berhenti di indeks terakhir, reset
  // oleh handleGenerate() (bukan effect) supaya gak double-state update.
  const [loadingStage, setLoadingStage] = useState(0);
  // Trigger reveal per kata HANYA untuk insight yang baru jadi.
  // Cache/cooldown/initial → fade biasa (animasi cuma untuk "new").
  const [revealKey, setRevealKey] = useState<string | null>(null);
  // "X dari Y" disimpan sebagai angka, bukan string yang di-parse regex
  // di komponen child.
  const [fewCurrent, setFewCurrent] = useState<number | null>(null);
  const [fewMin, setFewMin] = useState<number | null>(null);

  const isDisabled =
    status === 'loading' ||
    status === 'too_few_data' ||
    status === 'daily_cap';

  async function handleGenerate() {
    // Reset siklus loading ke tahap 0 SEBELUM setStatus('loading') —
    // supaya gak ada flash teks tahap akhir saat klik ulang.
    setLoadingStage(0);
    setStatus('loading');
    setErrorMsg(null);
    setFewCurrent(null);
    setFewMin(null);

    let res: Response;
    try {
      res = await fetch('/api/insights/generate', { method: 'POST' });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Network error';
      setStatus('error');
      setErrorMsg(message);
      return;
    }

    const data: Record<string, unknown> = await res
      .json()
      .catch(() => ({}));

    if (res.status === 201) {
      const newInsight = data as Insight;
      setInsight(newInsight);
      // Trigger reveal per kata untuk insight baru.
      setRevealKey(newInsight.id);
      setStatus('success');
      return;
    }

    if (res.status === 200 && data.cached === true) {
      setInsight(data as Insight);
      setStatus('cached');
      return;
    }

    if (res.status === 400) {
      const msg =
        typeof data.error === 'string'
          ? data.error
          : 'Validasi gagal';
      if (msg.includes('data belum cukup')) {
        setStatus('too_few_data');
        if (
          typeof data.currentTxCount === 'number' &&
          typeof data.minTxCount === 'number'
        ) {
          setFewCurrent(data.currentTxCount);
          setFewMin(data.minTxCount);
        }
        setErrorMsg(msg);
        return;
      }
      setStatus('error');
      setErrorMsg(msg);
      return;
    }

    if (res.status === 429) {
      const msg =
        typeof data.error === 'string'
          ? data.error
          : 'Batas harian tercapai';
      setStatus('daily_cap');
      setErrorMsg(msg);
      return;
    }

    const fallback =
      typeof data.error === 'string'
        ? data.error
        : `Gagal (status ${res.status})`;
    setStatus('error');
    setErrorMsg(fallback);
  }

  const isLoading = status === 'loading';

  return (
    <Card className="relative overflow-hidden">
      {/* Border gradient berputar saat loading, statis saat idle.
          Wrapper overflow-hidden supaya conic-gradient yang di-rotate
          inset -50% gak ngalir ke luar kartu. */}
      <div
        aria-hidden
        className={[
          'absolute inset-0 rounded-[20px] pointer-events-none',
          isLoading ? 'opacity-95' : 'opacity-60',
          'transition-opacity duration-200',
        ].join(' ')}
        style={{
          padding: 1,
          background: 'var(--ai-gradient)',
          WebkitMask:
            'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
          mask:
            'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
          WebkitMaskComposite: 'xor',
          maskComposite: 'exclude',
        }}
      />
      {/* Lingkaran conic-gradient di belakang konten. Di-rotate
          (transform: rotate) pakai animasi spin HANYA saat loading. */}
      <div
        aria-hidden
        className="absolute"
        style={{
          top: '-50%',
          left: '-50%',
          right: '-50%',
          bottom: '-50%',
          background:
            'conic-gradient(from 0deg, transparent 0deg, var(--brand) 90deg, var(--cat-6) 180deg, var(--cat-3) 270deg, transparent 360deg)',
          opacity: isLoading ? 1 : 0,
          transition: 'opacity 250ms',
          animation: isLoading ? 'spin 2.4s linear infinite' : 'none',
        }}
      />

      <div className="relative">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2 text-[13px] text-fg-muted">
            <Sparkles className="w-3.5 h-3.5 text-fg" aria-hidden />
            Ringkasan AI
          </div>

          <motion.button
            type="button"
            onClick={handleGenerate}
            disabled={isDisabled}
            whileTap={
              isDisabled || reducedMotion
                ? undefined
                : { scale: 0.97 }
            }
            transition={snappy}
            className={[
              'inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-[var(--radius-control)] font-semibold text-sm',
              'transition-colors',
              isDisabled
                ? 'bg-surface-raised text-fg-subtle cursor-not-allowed'
                : 'bg-brand text-on-brand hover:opacity-95',
            ].join(' ')}
          >
            {isLoading ? (
              <>
                <span
                  aria-hidden
                  className="block w-3.5 h-3.5 rounded-full border-2 border-on-brand/40 border-t-on-brand animate-spin-slow"
                />
                Lagi mikir…
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" aria-hidden />
                Analisis Keuanganku
              </>
            )}
          </motion.button>
        </div>

        {/* region aria-live: screen reader akan membacakan insight baru
            saat muncul. Cukup satu region di sini. */}
        <div aria-live="polite" className="mt-4">
          <AnimatePresence mode="wait" initial={false}>
            {isLoading ? (
              <LoadingState
                key="loading"
                stage={LOADING_STAGES[loadingStage]}
                onAdvance={() =>
                  setLoadingStage((s) =>
                    Math.min(s + 1, LOADING_STAGES.length - 1)
                  )
                }
              />
            ) : insight ? (
              <InsightState
                key={`insight-${revealKey ?? 'cached'}`}
                insight={insight}
                status={status}
                reveal={revealKey != null && status === 'success'}
              />
            ) : (
              <EmptyState key="empty" />
            )}
          </AnimatePresence>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          {status === 'too_few_data' && (
            <TooFewDataMessage
              key="few"
              current={fewCurrent}
              min={fewMin}
            />
          )}
          {status === 'daily_cap' && (
            <StatusMessage key="cap" icon={AlertCircle}>
              Batas harian tercapai (maksimal 3 analisis per hari)
            </StatusMessage>
          )}
          {status === 'error' && (
            <ErrorMessage key="err" message={errorMsg} onRetry={handleGenerate} />
          )}
        </AnimatePresence>
      </div>
    </Card>
  );
}

// LoadingState: pakai setInterval internal untuk naikkan stage monoton.
// Naik dibatasi oleh Math.min di parent — jadi gak pernah wrap ke 0.
// Interval dimulai ulang kalau komponen mount ulang (key="loading" di
// AnimatePresence memicu unmount/remount setiap kali loading dinyalakan).
function LoadingState({
  stage,
  onAdvance,
}: {
  stage: string;
  onAdvance: () => void;
}) {
  useEffect(() => {
    const interval = setInterval(onAdvance, 1200);
    return () => clearInterval(interval);
  }, [onAdvance]);
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="space-y-2.5">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-[88%]" />
        <Skeleton className="h-4 w-[72%]" />
      </div>
      <div className="mt-4 text-[13px] text-fg-muted">{stage}</div>
    </motion.div>
  );
}

function InsightState({
  insight,
  status,
  reveal,
}: {
  insight: Insight;
  status: Status;
  reveal: boolean;
}) {
  const isCached = status === 'cached';
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
    >
      {reveal ? (
        <RevealText text={insight.content} />
      ) : (
        <p className="m-0 text-[15px] leading-relaxed text-fg whitespace-pre-wrap">
          {insight.content}
        </p>
      )}

      <div className="mt-4 flex items-center gap-2 flex-wrap">
        <span className="text-[12px] text-fg-muted tabular">
          Periode {insight.period_start} – {insight.period_end} · dibuat{' '}
          {relativeTime(insight.created_at)}
        </span>
        {isCached && (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-surface-raised border border-line text-[11px] text-fg-muted">
            Tersimpan
          </span>
        )}
      </div>

      {isCached && (
        <p className="mt-2 text-[12px] text-fg-muted m-0">
          Analisis baru bisa dibuat setelah ada transaksi baru atau 24 jam (
          {dateTimeFmt.format(
            new Date(
              new Date(insight.created_at).getTime() + 24 * 60 * 60 * 1000
            )
          )}{' '}
          WIB).
        </p>
      )}
    </motion.div>
  );
}

function EmptyState() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
    >
      <p className="m-0 text-[15px] text-fg-muted leading-relaxed">
        Belum ada insight. Klik tombol di atas buat mulai — AI bakal ngerangkum
        30 hari transaksi terakhir kamu dan kasih satu insight singkat.
      </p>
    </motion.div>
  );
}

function StatusMessage({
  icon: Icon,
  children,
}: {
  icon: LucideIcon;
  children: ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className="mt-4 flex items-start gap-2 text-[13px] text-fg-muted"
    >
      <Icon className="w-4 h-4 mt-0.5 text-warning" aria-hidden />
      <span>{children}</span>
    </motion.div>
  );
}

function TooFewDataMessage({
  current,
  min,
}: {
  current: number | null;
  min: number | null;
}) {
  const hasNumbers = current != null && min != null && min > 0;
  const pct = hasNumbers
    ? Math.min(100, Math.round((current! / min!) * 100))
    : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className="mt-4 text-[13px]"
    >
      <div className="text-fg-muted">
        {hasNumbers
          ? `Baru ada ${current} dari minimal ${min} transaksi dalam 30 hari terakhir`
          : 'Data belum cukup untuk dianalisis'}
      </div>
      {hasNumbers && (
        <>
          <div className="mt-2 h-1.5 rounded-full bg-surface-sunken overflow-hidden">
            <motion.div
              aria-hidden
              className="h-full rounded-full bg-brand origin-left"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: pct / 100 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>
          <a
            href="/transactions"
            className="mt-2 inline-flex items-center gap-1 text-brand text-[13px] font-medium hover:underline"
          >
            Catat transaksi
            <ArrowRight className="w-3.5 h-3.5" aria-hidden />
          </a>
        </>
      )}
    </motion.div>
  );
}

function ErrorMessage({
  message,
  onRetry,
}: {
  message: string | null;
  onRetry: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className="mt-4 flex items-start gap-3 text-[13px]"
    >
      <AlertCircle
        className="w-4 h-4 mt-0.5 text-expense shrink-0"
        aria-hidden
      />
      <div className="min-w-0">
        <div className="text-fg">{message ?? 'Gagal menghasilkan insight'}</div>
        <button
          type="button"
          onClick={onRetry}
          className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] border border-line bg-surface-sunken text-fg-muted text-[12px] hover:text-fg hover:border-line-strong transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" aria-hidden />
          Coba lagi
        </button>
      </div>
    </motion.div>
  );
}
