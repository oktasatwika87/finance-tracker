'use client';

import { useState } from 'react';
import type { Insight } from '@/types';

type Status =
  | 'idle'
  | 'loading'
  | 'success'
  | 'cached'
  | 'too_few_data'
  | 'daily_cap'
  | 'error';

const STATUS_BORDER: Record<Status, string> = {
  idle: '#1baf7a',
  loading: '#52514e',
  success: '#1baf7a',
  cached: '#52514e',
  too_few_data: '#eb6834',
  daily_cap: '#eb6834',
  error: '#c0392b',
};

const STATUS_LABEL: Record<Status, string> = {
  idle: '',
  loading: 'Lagi mikir…',
  success: 'Insight baru',
  cached: 'Insight tersimpan (cooldown)',
  too_few_data: 'Data belum cukup',
  daily_cap: 'Batas harian tercapai',
  error: 'Gagal',
};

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

type Props = {
  initialInsight: Insight | null;
};

// Panel "Analisis Keuanganku". Server component ngirim insight
// terakhir sebagai initial state, lalu client ambil alih buat
// trigger POST generate. Output Gemini dirender sebagai plain text
// (JSX auto-escape), JANGAN pake dangerouslySetInnerHTML karena note
// user ikut masuk prompt jadi output dianggap untrusted.
export function AIInsightPanel({ initialInsight }: Props) {
  const [insight, setInsight] = useState<Insight | null>(initialInsight);
  const [status, setStatus] = useState<Status>('idle');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isDisabled =
    status === 'loading' ||
    status === 'too_few_data' ||
    status === 'daily_cap';

  async function handleGenerate() {
    setStatus('loading');
    setErrorMsg(null);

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
      setInsight(data as Insight);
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
        const count = data.currentTxCount;
        const min = data.minTxCount;
        setErrorMsg(
          typeof count === 'number' && typeof min === 'number'
            ? `Data belum cukup untuk dianalisis: baru ${count} transaksi dalam 30 hari terakhir (sampai hari ini), minimal ${min}.`
            : msg
        );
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

  const borderColor = STATUS_BORDER[status];
  const label = STATUS_LABEL[status];

  return (
    <section style={{ marginBottom: 24 }}>
      <div
        style={{
          border: '1px solid #e1e0d9',
          borderLeft: `4px solid ${borderColor}`,
          borderRadius: 6,
          padding: '12px 16px',
          background: '#fafaf7',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ minWidth: 0 }}>
            <div
              style={{
                fontSize: 11,
                color: '#52514e',
                textTransform: 'uppercase',
                letterSpacing: 0.5,
              }}
            >
              Analisis Keuanganku
            </div>
            <div
              style={{ fontSize: 13, color: '#52514e', marginTop: 4 }}
            >
              AI ngerangkum 30 hari transaksi terakhir kamu dan kasih
              satu insight singkat.
            </div>
          </div>
          <button
            onClick={handleGenerate}
            disabled={isDisabled}
            style={{
              padding: '8px 16px',
              borderRadius: 6,
              border: `1px solid ${isDisabled ? '#c5c4be' : '#1baf7a'}`,
              background: isDisabled ? '#c5c4be' : '#1baf7a',
              color: '#fff',
              cursor: isDisabled ? 'not-allowed' : 'pointer',
              fontSize: 14,
              fontWeight: 600,
              whiteSpace: 'nowrap',
            }}
          >
            {status === 'loading' ? 'Lagi mikir…' : 'Analisis Keuanganku'}
          </button>
        </div>

        {label && status !== 'loading' && (
          <div style={{ marginTop: 10, fontSize: 12, color: '#52514e' }}>
            {label}
          </div>
        )}

        {insight && (
          <div
            style={{
              marginTop: 12,
              paddingTop: 12,
              borderTop: '1px solid #e1e0d9',
            }}
          >
            <p
              style={{
                margin: 0,
                fontSize: 14,
                lineHeight: 1.6,
                color: '#171717',
                whiteSpace: 'pre-wrap',
              }}
            >
              {insight.content}
            </p>
            <div style={{ marginTop: 8, fontSize: 11, color: '#888' }}>
              Periode {insight.period_start} – {insight.period_end} ·{' '}
              dibuat {relativeTime(insight.created_at)}
            </div>
            {status === 'cached' && (
              <div style={{ marginTop: 8, fontSize: 12, color: '#52514e' }}>
                Insight ini masih baru. Bisa bikin lagi setelah ada
                transaksi baru, atau setelah pukul{' '}
                {dateTimeFmt.format(
                  new Date(
                    new Date(insight.created_at).getTime() +
                      24 * 60 * 60 * 1000
                  )
                )}{' '}
                WIB.
              </div>
            )}
          </div>
        )}

        {(status === 'too_few_data' ||
          status === 'daily_cap' ||
          status === 'error') &&
          errorMsg && (
            <div
              style={{
                marginTop: 10,
                fontSize: 13,
                color:
                  status === 'error' ? '#c0392b' : '#a85a2a',
              }}
            >
              {errorMsg}
            </div>
          )}
      </div>
    </section>
  );
}
