// Skeleton halaman Transaksi: susunannya sama dengan transactions/page.tsx
// supaya gak ada lompatan layout pas data masuk. Server component, jadi
// render CSS langsung tanpa JS hydration.
//
// Skeletonnya diam, tanpa animasi masuk, supaya isinya gak masuk dua kali
// pas data aslinya udah tampil.
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';

export default function TransactionsLoading() {
  return (
    <div className="px-4 py-4 md:px-8 md:pt-8 md:pb-12">
      {/* Header: judul di kiri, pemilih bulan di kanan. */}
      <div className="flex items-center justify-between gap-3 lg:gap-4">
        <div className="grid gap-1">
          <Skeleton className="my-[3px] h-6 w-28" />
          <Skeleton className="my-[3px] hidden h-3 w-24 lg:block" />
        </div>
        <div className="flex items-center gap-1">
          <Skeleton className="size-9 lg:size-11" radius="control" />
          <Skeleton className="h-4 w-[76px] lg:w-[128px]" />
          <Skeleton className="size-9 lg:size-11" radius="control" />
        </div>
      </div>

      {/* Grid yang sama dengan page.tsx: kolom kanan dulu, lalu daftar. */}
      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="flex min-w-0 flex-col gap-4 lg:col-span-4 lg:col-start-9 lg:row-start-1 lg:self-start">
          <RingkasanSkeleton />
          <div className="hidden lg:block">
            <FilterSkeleton />
          </div>
        </div>

        <div className="min-w-0 lg:col-span-8 lg:col-start-1 lg:row-start-1">
          <DaftarSkeleton />
        </div>
      </div>
    </div>
  );
}

function RingkasanSkeleton() {
  return (
    <Card>
      {/* Versi HP: dua kolom pemasukan dan pengeluaran. */}
      <div className="grid grid-cols-2 gap-3 lg:hidden">
        <div className="grid gap-1">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-6 w-28" />
        </div>
        <div className="grid gap-1">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-6 w-28" />
        </div>
      </div>
      <Skeleton className="mt-3 h-3 w-40 lg:hidden" />

      {/* Versi desktop: tiga baris di kolom kanan. */}
      <div className="hidden lg:block">
        <Skeleton className="h-5 w-24" />
        <div className="mt-3 grid gap-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex items-center justify-between gap-3">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-28" />
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}

function FilterSkeleton() {
  return (
    <Card>
      <div className="mb-3 flex items-center justify-between">
        <Skeleton className="h-5 w-16" />
        <Skeleton className="h-8 w-24" radius="inner" />
      </div>
      <div className="grid gap-5">
        <div className="grid gap-2">
          <Skeleton className="h-3 w-16" />
          <div className="flex flex-wrap gap-2">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-9 w-24 rounded-full" />
            ))}
          </div>
        </div>
        <div className="grid gap-2">
          <Skeleton className="h-3 w-16" />
          <div className="flex flex-wrap gap-2">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-9 w-28 rounded-full" />
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
}

function DaftarSkeleton() {
  return (
    <div className="lg:rounded-card lg:border lg:border-line lg:bg-surface lg:p-5">
      {/* Baris pencarian sama pilihan jenis. */}
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-x-2 gap-y-4 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-x-3">
        <Skeleton className="h-(--control-l) w-full" radius="control" />
        <Skeleton className="size-11 lg:hidden" radius="inner" />
        <div className="col-span-2 row-start-2 lg:col-span-1 lg:col-start-2 lg:row-start-1">
          <Skeleton className="h-(--control-m) w-full" radius="control" />
        </div>
      </div>

      {/* Dua grup tanggal, sama seperti daftarnya. */}
      <div className="mt-4 grid gap-2">
        <GrupSkeleton />
        <GrupSkeleton />
      </div>
    </div>
  );
}

function GrupSkeleton() {
  return (
    <div className="grid gap-0.5">
      <div className="flex h-(--control-s) items-center justify-between gap-3 px-3">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-3 w-20" />
      </div>
      <div className="grid gap-0.5">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="flex min-h-16 items-center gap-3 rounded-control px-3"
          >
            <Skeleton className="size-10" radius="full" />
            <div className="grid min-w-0 flex-1 gap-1">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-24" />
            </div>
            <Skeleton className="h-4 w-20" />
          </div>
        ))}
      </div>
    </div>
  );
}
