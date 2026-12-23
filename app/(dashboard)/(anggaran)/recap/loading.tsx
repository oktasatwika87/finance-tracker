// Skeleton halaman Rekap: susunannya sama dengan RekapHalaman, diam tanpa
// animasi masuk.
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';

export default function RecapLoading() {
  return (
    <div className="px-4 py-4 md:px-8 md:pt-6 md:pb-12">
      <div className="mb-4 flex items-center justify-between gap-3 md:mb-6">
        <div className="grid gap-1">
          <Skeleton className="my-[3px] h-6 w-24" />
          <Skeleton className="my-[3px] hidden h-3 w-56 lg:block" />
        </div>
        <div className="flex h-(--control-s) items-center lg:h-(--control-m)">
          <Skeleton className="h-4 w-32 lg:w-52" />
        </div>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-4 *:h-full">
          <Card>
            <Judul lebar="w-28" />
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-1">
              <Skeleton className="h-10 w-full lg:h-5" />
              <Skeleton className="h-10 w-full lg:h-5" />
            </div>
            <div className="mt-3 border-t border-line pt-3">
              <Skeleton className="h-6 w-full" />
            </div>
            <Skeleton className="mt-3 h-4 w-4/5" />
          </Card>
        </div>

        <div className="min-w-0 lg:col-span-8 *:h-full">
          <Card>
            <Judul lebar="w-44" />
            <div className="mb-4 grid grid-cols-2 gap-3">
              <Skeleton className="h-[62px] w-28 lg:h-11" />
              <Skeleton className="h-[62px] w-28 lg:h-11" />
            </div>
            <Skeleton className="h-[220px] w-full" />
            <Skeleton className="mt-3 h-4 w-44" />
          </Card>
        </div>

        <div className="min-w-0 lg:col-span-6 *:h-full">
          <Card>
            <Judul lebar="w-28" />
            <div className="grid gap-3">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="flex h-11 items-center gap-3">
                  <Skeleton className="size-8 shrink-0" radius="full" />
                  <Skeleton className="h-5 w-full" />
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="min-w-0 lg:col-span-6 *:h-full">
          <Card>
            <Judul lebar="w-44" />
            <Skeleton className="h-[220px] w-full" />
            <Skeleton className="mt-2 h-4 w-56" />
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
