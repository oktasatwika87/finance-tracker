'use client';

import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';
import { TransactionRow } from '@/components/ui/TransactionRow';
import { useTransactionSheet } from '@/components/transactions/TransactionSheetContext';
import { cn } from '@/lib/cn';
import { formatDay, shiftDay } from '@/lib/format';
import type { Transaction } from '@/types';

export type TransaksiTerbaru = Transaction & {
  // Supabase bisa balikin relasi sebagai object atau array.
  categories: { name: string } | { name: string }[] | null;
};

function namaKategori(item: TransaksiTerbaru): string {
  const c = item.categories;
  if (!c) return 'Tanpa kategori';
  if (Array.isArray(c)) return c[0]?.name ?? 'Tanpa kategori';
  return c.name;
}

// Kartu Transaksi terbaru: 5 baris terakhir (4 di HP). Ketuk baris
// membuka sheet ubah.
export function TransaksiTerbaruCard({
  items,
  today,
}: {
  items: TransaksiTerbaru[];
  today: string;
}) {
  const { openEdit, lastSavedId, setLastSavedId } = useTransactionSheet();
  const kemarin = shiftDay(today, -1);
  // Yang ikut gerak masuk cuma baris dari awal. Baris baru punya geraknya
  // sendiri.
  const [awal] = useState(() => new Set(items.map((item) => item.id)));

  // Baris baru baru ada setelah data selesai dimuat ulang, jadi sorotan
  // cuma dihitung kalau baris itu sudah kelihatan di daftar.
  const adaBarisBaru = lastSavedId
    ? items.some((item) => item.id === lastSavedId)
    : false;

  // Sorotan baris baru selesai, lalu idnya dikosongkan supaya gak nyala
  // lagi waktu balik ke Beranda.
  useEffect(() => {
    if (!lastSavedId || !adaBarisBaru) return;
    // k-hint: jeda 500 ms + memudar 1.600 ms, plus sedikit cadangan.
    const timer = setTimeout(() => setLastSavedId(null), 2300);
    return () => clearTimeout(timer);
  }, [lastSavedId, adaBarisBaru, setLastSavedId]);

  return (
    <Card
      title="Transaksi terbaru"
      action={
        <Link
          href="/transactions"
          className="k-sentuh inline-flex h-(--control-s) items-center gap-1 rounded-control px-3 text-label font-semibold text-fg transition-colors hover:bg-surface-raised"
        >
          Lihat semua
          <Icon name="kanan" size={16} />
        </Link>
      }
    >
      <div className="-mx-3 grid gap-0.5">
        {items.map((item, i) => {
          const kategori = namaKategori(item);
          const judul = item.note?.trim() ? item.note : kategori;
          const meta =
            item.date === today
              ? 'Hari ini'
              : item.date === kemarin
                ? 'Kemarin'
                : formatDay(item.date);

          return (
            // Baris ke-5 disembunyikan di HP lewat class, bukan render
            // terpisah, biar urutan DOM sama di semua lebar layar.
            <div
              key={item.id}
              className={cn(
                i === 4 && 'hidden lg:block',
                awal.has(item.id) && 'k-baris',
              )}
              style={{ '--d': i } as CSSProperties}
            >
              <TransactionRow
                tx={{
                  id: item.id,
                  title: judul,
                  category: kategori,
                  amount: item.amount,
                  type: item.type,
                  meta,
                }}
                swipe={false}
                surface="surface"
                isNew={item.id === lastSavedId}
                onOpen={() => openEdit(item)}
              />
            </div>
          );
        })}
      </div>
    </Card>
  );
}
