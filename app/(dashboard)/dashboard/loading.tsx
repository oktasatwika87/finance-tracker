// Skeleton dashboard: bentuknya harus sama dengan layout final supaya
// gak ada layout shift saat data masuk. Server component, jadi render CSS
// langsung tanpa JS hydration.
//
// Skeletonnya diam, tanpa animasi masuk, supaya kartu gak masuk dua kali
// pas data-nya udah tampil.
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';

export default function DashboardLoading() {
  return (
    <div className="px-4 py-4 md:px-8 md:pt-8 md:pb-12">
      {/* Header skeleton: di HP judulnya sr-only, jadi sembunyi. */}
      <div className="md:mb-6">
        <Skeleton className="hidden h-6 w-28 md:block" />
        <Skeleton className="mt-1 hidden h-4 w-44 md:block" />
      </div>

      {/* Grid yang sama dengan dashboard/page.tsx (wrapper, span, tinggi). */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-8 *:h-full">
          <PacuSkeleton />
        </div>

        <div className="flex min-w-0 flex-col gap-4 lg:col-span-4">
          <div className="min-w-0 *:h-full">
            <ArusKasSkeleton />
          </div>
          <div className="min-w-0 flex-1 *:h-full">
            <AnalisisSkeleton />
          </div>
        </div>

        <div className="min-w-0 lg:col-span-6 *:h-full">
          <TransaksiSkeleton />
        </div>

        <div className="min-w-0 lg:col-span-6 *:h-full">
          <KategoriSkeleton />
        </div>

        <div className="min-w-0 lg:col-span-12 *:h-full">
          <TrenSkeleton />
        </div>
      </div>
    </div>
  );
}

function PacuSkeleton() {
  return (
    <Card>
      <Skeleton className="h-4 w-44" />
      <Skeleton className="mt-2 h-11 w-56" />
      <Skeleton className="mt-2 h-3 w-44" />
      <Skeleton className="mt-1 h-3 w-36" />
      <Skeleton className="mt-4 h-[220px] w-full" />
    </Card>
  );
}

function ArusKasSkeleton() {
  return (
    <Card>
      <Skeleton className="h-5 w-40" />
      <Skeleton className="mt-3 h-7 w-48" />
      <Skeleton className="mt-4 h-2 w-full" />
      <Skeleton className="mt-2 h-3 w-52" />
      <div className="mt-4 grid gap-3 lg:grid-cols-2">
        <Skeleton className="h-5 w-36" />
        <Skeleton className="h-5 w-36" />
      </div>
    </Card>
  );
}

function AnalisisSkeleton() {
  return (
    <Card>
      <div className="flex items-center gap-2">
        <Skeleton className="size-8" radius="full" />
        <Skeleton className="h-5 w-24" />
        <Skeleton className="ml-auto h-3 w-16" />
      </div>
      <Skeleton className="mt-3 h-4 w-full" />
      <Skeleton className="mt-2 h-4 w-11/12" />
      <Skeleton className="mt-2 h-4 w-4/5" />
      <div className="mt-3 flex items-center justify-between">
        <Skeleton className="h-3 w-28" />
        <Skeleton className="h-8 w-28" radius="inner" />
      </div>
    </Card>
  );
}

function TransaksiSkeleton() {
  return (
    <Card>
      <div className="mb-3 flex items-center justify-between">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-8 w-24" radius="inner" />
      </div>
      <div className="grid gap-3">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="flex items-center gap-3">
            <Skeleton className="size-8" radius="full" />
            <div className="flex-1">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="mt-1 h-3 w-24" />
            </div>
            <Skeleton className="h-4 w-20" />
          </div>
        ))}
        <div className="hidden items-center gap-3 lg:flex">
          <Skeleton className="size-8" radius="full" />
          <div className="flex-1">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="mt-1 h-3 w-24" />
          </div>
          <Skeleton className="h-4 w-20" />
        </div>
      </div>
    </Card>
  );
}

function KategoriSkeleton() {
  return (
    <Card>
      <Skeleton className="h-5 w-28" />
      <div className="mt-3 grid gap-3">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="grid grid-cols-[32px_minmax(0,1fr)] items-center gap-x-3">
            <Skeleton className="size-8" radius="full" />
            <div>
              <Skeleton className="h-4 w-28" />
              <Skeleton className="mt-1.5 h-1.5 w-full" />
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

function TrenSkeleton() {
  return (
    <Card>
      <div className="flex items-center justify-between">
        <Skeleton className="h-5 w-44" />
        <div className="flex items-center gap-4">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-3 w-24" />
        </div>
      </div>
      <Skeleton className="mt-4 h-[220px] w-full" />
    </Card>
  );
}
