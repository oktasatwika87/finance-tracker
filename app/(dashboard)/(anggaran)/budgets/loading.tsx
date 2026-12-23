// Skeleton halaman Anggaran: susunannya sama dengan AnggaranHalaman, diam
// tanpa animasi masuk.
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';

export default function BudgetsLoading() {
  return (
    <div className="px-4 py-4 md:px-8 md:pt-6 md:pb-12">
      <div className="mb-4 grid gap-1 md:mb-6">
        <Skeleton className="my-[3px] h-6 w-32" />
        <Skeleton className="my-[3px] h-3 w-44" />
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-12">
          <Card className="grid gap-4 md:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] md:items-end md:gap-8">
            <div className="grid gap-2">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-11 w-56" />
              <Skeleton className="h-4 w-32" />
            </div>
            <div className="grid gap-8">
              <Skeleton className="h-3 w-full" radius="full" />
              <Skeleton className="h-4 w-3/5" />
            </div>
          </Card>
        </div>

        <div className="min-w-0 lg:col-span-8">
          <Card>
            <Judul lebar="w-28" />
            <div className="grid gap-7 py-3">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="grid gap-2">
                  <div className="flex h-8 items-center gap-3">
                    <Skeleton className="size-8 shrink-0" radius="full" />
                    <Skeleton className="h-4 w-full" />
                  </div>
                  <Skeleton className="my-[3px] h-2 w-full" radius="full" />
                  <Skeleton className="h-4 w-2/5" />
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="min-w-0 lg:col-span-4">
          <Card>
            <Judul lebar="w-44" />
            <div className="grid gap-3">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="flex h-10 items-center gap-3">
                  <Skeleton className="size-8 shrink-0" radius="full" />
                  <Skeleton className="h-8 w-full" />
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Judul({ lebar }: { lebar: string }) {
  return (
    <div className="mb-3 flex min-h-8 items-center">
      <Skeleton className={`h-5 ${lebar}`} />
    </div>
  );
}
