// Skeleton dashboard: bentuknya harus sama dengan layout final supaya
// gak ada layout shift saat data masuk. Server component → render CSS
// langsung tanpa JS hydration.
import type { CSSProperties } from 'react';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';

export default function DashboardLoading() {
  return (
    <div className="px-4 md:px-6 py-5 md:py-6 max-w-[1200px] mx-auto">
      {/* Header skeleton */}
      <div className="mb-5">
        <Skeleton className="h-7 w-40 mb-2" />
        <Skeleton className="h-4 w-64" />
      </div>

      {/* Grid yang sama dengan dashboard/page.tsx (wrapper, span, tinggi). */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-8 k-enter *:h-full" style={{ '--i': 0 } as CSSProperties}>
          <PaceSkeleton />
        </div>
        <div className="min-w-0 lg:col-span-4 flex flex-col gap-4">
          <div className="k-enter *:h-full" style={{ '--i': 1 } as CSSProperties}>
            <SmallCardSkeleton />
          </div>
          <div className="flex-1 k-enter *:h-full" style={{ '--i': 2 } as CSSProperties}>
            <BalanceSkeleton />
          </div>
        </div>
        <div className="min-w-0 lg:col-span-6 k-enter *:h-full" style={{ '--i': 3 } as CSSProperties}>
          <ListSkeleton rows={4} />
        </div>
        <div className="min-w-0 lg:col-span-6 k-enter *:h-full" style={{ '--i': 4 } as CSSProperties}>
          <ChartSkeleton />
        </div>
      </div>
    </div>
  );
}

function PaceSkeleton() {
  return (
    <Card>
      <Skeleton className="h-4 w-40 mb-3" />
      <Skeleton className="h-12 w-56 mb-4" />
      <Skeleton className="h-3 w-44 mb-2" />
      <Skeleton className="h-4 w-72 mb-4" />
      <Skeleton className="h-[220px] w-full" />
    </Card>
  );
}

function SmallCardSkeleton() {
  return (
    <Card>
      <Skeleton className="h-4 w-32 mb-3" />
      <Skeleton className="h-5 w-full mb-2" />
      <Skeleton className="h-5 w-3/4" />
    </Card>
  );
}

function BalanceSkeleton() {
  return (
    <Card>
      <Skeleton className="h-4 w-36 mb-3" />
      <Skeleton className="h-9 w-48 mb-4" />
      <Skeleton className="h-3 w-full mb-2" />
      <Skeleton className="h-3 w-full" />
    </Card>
  );
}

function ListSkeleton({ rows }: { rows: number }) {
  return (
    <Card>
      <Skeleton className="h-4 w-40 mb-3" />
      <ul className="m-0 p-0 list-none flex flex-col gap-3">
        {Array.from({ length: rows }).map((_, i) => (
          <li key={i} className="flex items-center gap-2.5">
            <Skeleton className="w-8 h-8" radius="full" />
            <Skeleton className="h-4 flex-1" />
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-4 w-8" />
          </li>
        ))}
      </ul>
    </Card>
  );
}

function ChartSkeleton() {
  return (
    <Card>
      <Skeleton className="h-4 w-40 mb-3" />
      <div className="flex items-center gap-4 mb-3">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-3 w-28" />
      </div>
      <Skeleton className="h-[220px] w-full" />
    </Card>
  );
}
