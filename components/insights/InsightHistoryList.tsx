'use client';

import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Button } from '@/components/ui/Button';
import { PesanGalat } from '@/components/ui/PesanGalat';
import { cn } from '@/lib/cn';
import { formatHariDibuat, formatPeriode } from '@/lib/format';
import type { HalamanRiwayat } from '@/lib/insight-history';
import { exit as keluar, smooth } from '@/lib/motion';
import type { Insight } from '@/types';

/** `masuk` cuma ada di item yang datang setelah halaman kebuka. */
export type ItemRiwayat = Insight & {
  masuk?: { dari: 'atas' | 'bawah'; i: number };
};

type Props = {
  items: ItemRiwayat[];
  nextBefore: string | null;
  onMuat: (halaman: HalamanRiwayat) => void;
  zona: string;
  tahunIni: string;
};

// Kartu Riwayat: analisis lama, 10 per muat.
export function InsightHistoryList({
  items,
  nextBefore,
  onMuat,
  zona,
  tahunIni,
}: Props) {
  const [memuat, setMemuat] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);
  const [kabar, setKabar] = useState('');
  const daftar = useRef<HTMLUListElement>(null);
  const fokusKe = useRef<string | null>(null);

  // Tombolnya nonaktif waktu memuat, jadi fokusnya lepas. Lanjutkan dari
  // item baru yang pertama.
  useEffect(() => {
    if (!fokusKe.current) return;
    daftar.current
      ?.querySelector<HTMLElement>(`[data-id="${fokusKe.current}"]`)
      ?.focus({ preventScroll: true });
    fokusKe.current = null;
  }, [items]);

  const muatLagi = async () => {
    if (memuat || !nextBefore) return;
    setMemuat(true);
    setGalat(null);
    setKabar('');
    try {
      const params = new URLSearchParams({ before: nextBefore });
      const res = await fetch(`/api/insights/history?${params}`);
      if (!res.ok) throw new Error(`status ${res.status}`);
      const halaman = (await res.json()) as HalamanRiwayat;
      fokusKe.current = halaman.items[0]?.id ?? null;
      setKabar(`${halaman.items.length} analisis lama ditambahkan`);
      onMuat(halaman);
    } catch {
      setGalat('Riwayat gagal dimuat. Coba lagi.');
    } finally {
      setMemuat(false);
    }
  };

  return (
    // Bukan Card, soalnya kotaknya sendiri ikut layout animation. Radius
    // ditulis di style supaya sudutnya gak gepeng waktu kotak melar.
    <motion.section
      layout
      transition={smooth}
      style={{ borderRadius: 20 }}
      className="border border-line bg-surface p-4 text-fg md:p-5"
    >
      <motion.h2
        layout="position"
        transition={smooth}
        className="mb-3 flex min-h-8 items-center text-title"
      >
        Riwayat
      </motion.h2>

      <ul ref={daftar} className="grid grid-cols-[minmax(0,1fr)]">
        {items.map((item, i) => (
          <Item
            key={item.id}
            item={item}
            urutan={i}
            zona={zona}
            tahunIni={tahunIni}
          />
        ))}
      </ul>

      <AnimatePresence initial={false} mode="popLayout">
        {nextBefore ? (
          <motion.div
            key="muat-lagi"
            layout="position"
            transition={smooth}
            exit={{ opacity: 0, y: 12, transition: keluar }}
            className="relative grid gap-2 pt-3 md:justify-items-center"
          >
            <PesanGalat teks={galat} />
            <Button
              variant="secondary"
              loading={memuat}
              onClick={muatLagi}
              className="w-full md:w-auto"
            >
              Muat lagi
            </Button>
          </motion.div>
        ) : null}
      </AnimatePresence>
      <p role="status" className="sr-only">
        {kabar}
      </p>
    </motion.section>
  );
}

function Item({
  item,
  urutan,
  zona,
  tahunIni,
}: {
  item: ItemRiwayat;
  urutan: number;
  zona: string;
  tahunIni: string;
}) {
  const [buka, setBuka] = useState(false);
  const [terpotong, setTerpotong] = useState(false);
  // Urutan masuk dikunci di awal, biar gak berubah waktu ada item baru.
  const [masuk] = useState(item.masuk ?? { dari: null, i: urutan });
  const teks = useRef<HTMLParagraphElement>(null);

  // Tombol cuma ada kalau teksnya memang lebih dari dua baris.
  useEffect(() => {
    const el = teks.current;
    if (!el || buka) return;
    const ro = new ResizeObserver(() =>
      setTerpotong(el.scrollHeight > el.clientHeight + 1),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, [buka]);

  const tanggal = formatHariDibuat(item.created_at, zona, tahunIni);
  const periode = formatPeriode(item.period_start, item.period_end);
  const idTeks = `riwayat-${item.id}`;
  const label = buka ? 'Tutup' : 'Baca semua';
  const asal = [item.model, item.prompt_version].filter(Boolean).join(' · ');

  return (
    <motion.li
      layout="position"
      transition={smooth}
      data-id={item.id}
      tabIndex={-1}
      className="border-t border-line pt-3 pb-1 outline-none first:border-t-0 first:pt-0"
    >
      <div
        className={cn(
          'grid grid-cols-[minmax(0,1fr)] gap-1',
          masuk.dari ? 'k-riwayat-baru' : 'k-riwayat-awal',
          masuk.dari === 'atas' && 'is-atas',
        )}
        style={{ '--i': masuk.i } as CSSProperties}
      >
        <div className="flex flex-wrap items-baseline gap-x-2 text-caption text-fg-muted">
          <h3 className="text-body-strong text-fg">{tanggal}</h3>
          {periode ? <span>{periode}</span> : null}
        </div>

        {/* Pembungkus yang melar, hurufnya sendiri cuma pindah posisi. */}
        <motion.div layout transition={smooth} className="overflow-hidden">
          <motion.p
            ref={teks}
            id={idTeks}
            layout="position"
            transition={smooth}
            className={cn(
              'max-w-[68ch] text-body wrap-anywhere',
              !buka && 'line-clamp-2',
            )}
          >
            {item.content}
          </motion.p>
        </motion.div>

        <motion.div
          layout="position"
          transition={smooth}
          className="flex min-h-9 items-center justify-between gap-3 text-caption text-fg-muted"
        >
          <span className="min-w-0 truncate">{asal}</span>
          {terpotong ? (
            <Button
              variant="ghost"
              size="s"
              aria-expanded={buka}
              aria-controls={idTeks}
              aria-label={`${label}, analisis ${tanggal}`}
              onClick={() => setBuka((b) => !b)}
              className="-mr-3 shrink-0"
            >
              <span className="k-mask">
                <span key={label} className="k-pesan">
                  {label}
                </span>
              </span>
            </Button>
          ) : null}
        </motion.div>
      </div>
    </motion.li>
  );
}
