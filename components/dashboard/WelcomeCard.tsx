'use client';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Illustration } from '@/components/ui/Illustration';
import { useTransactionSheet } from '@/components/transactions/TransactionSheetContext';

// Sambutan buat yang belum punya transaksi: ilustrasi dompet, judul,
// dan tombol tambah transaksi.
export function WelcomeCard({ className }: { className?: string }) {
  const { openAdd } = useTransactionSheet();

  return (
    <Card className={className}>
      <div className="grid justify-items-center gap-3 px-2 py-6 text-center lg:min-h-[380px] lg:content-center lg:py-8">
        <Illustration name="dompet" size={160} title="Dompet" />

        <h2 className="text-title text-fg">Catat transaksi pertamamu</h2>
        <p className="max-w-[34ch] text-body text-fg-muted">
          Pengeluaran bulan ini, arus kas, dan rinciannya per kategori akan
          muncul di sini.
        </p>

        <div className="mt-2">
          <Button variant="primary" size="m" icon="tambah" onClick={openAdd}>
            Tambah transaksi
          </Button>
        </div>
      </div>
    </Card>
  );
}
