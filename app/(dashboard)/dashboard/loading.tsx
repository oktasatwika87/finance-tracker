// Skeleton dashboard: bentuknya harus sama dengan layout final supaya
// gak ada layout shift saat data masuk. Server component → render CSS
// langsung tanpa JS hydration.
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

      <div className="flex flex-col gap-4 lg:grid lg:grid-cols-12 lg:gap-4">
        <div className="lg:hidden flex flex-col gap-4">
          <PaceSkeleton />
          <SmallCardSkeleton />
          <BalanceSkeleton />
          <ListSkeleton rows={3} />
          <ChartSkeleton />
        </div>

        <div className="hidden lg:grid lg:grid-cols-12 lg:gap-4 lg:auto-rows-min">
          <PaceSkeleton />
          <div className="lg:col-span-4 flex flex-col gap-4">
            <SmallCardSkeleton />
            <BalanceSkeleton />
          </div>
          <div className="lg:col-span-6">
            <ListSkeleton rows={4} />
          </div>
          <div className="lg:col-span-6">
            <ChartSkeleton />
          </div>
        </div>
      </div>
    </div>
  );
}

function PaceSkeleton() {
  return (
    <Card className="lg:col-span-8">
      <Skeleton className="h-4 w-40 mb-3" />
      <Skeleton className="h-12 w-56 mb-4" />
      <Skeleton className="h-3 w-44 mb-2" />
      <Skeleton className="h-4 w-72 mb-4" />
      <Skeleton className="h-44 w-full" />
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
            <Skeleton className="w-8 h-8 rounded-full" />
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
      <Skeleton className="h-52 w-full" />
    </Card>
  );
}
