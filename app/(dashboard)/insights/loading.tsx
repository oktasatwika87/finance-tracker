// Skeleton halaman Analisis: susunannya sama dengan insights/page.tsx, diam
// tanpa animasi masuk.
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';

export default function InsightsLoading() {
  return (
    <div className="px-4 py-4 md:px-8 md:pt-8 md:pb-12">
      <div className="mb-4 grid gap-1 md:mb-6">
        <Skeleton className="my-[3px] h-6 w-28" />
        <Skeleton className="my-[3px] h-3 w-64" />
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-12">
        <div className="flex min-w-0 flex-col gap-4 lg:col-span-8">
          <Card className="grid gap-4">
            <div className="flex items-center gap-2">
              <Skeleton className="size-8" radius="full" />
              <Skeleton className="h-5 w-24" />
            </div>
            <Skeleton className="h-4 w-full max-w-[60ch]" />
            <Skeleton className="h-(--control-l) w-full" radius="control" />
            <Skeleton className="h-3 w-4/5" />
          </Card>

          <Card>
            <div className="mb-3 flex min-h-8 items-center">
              <Skeleton className="h-5 w-32" />
            </div>
            <div className="grid gap-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-11/12" />
              <Skeleton className="h-4 w-3/5" />
            </div>
          </Card>
        </div>

        <div className="min-w-0 lg:col-span-4 lg:self-start">
          <Card>
            <div className="mb-3 flex min-h-8 items-center">
              <Skeleton className="h-5 w-36" />
            </div>
            <Skeleton className="h-3 w-full" />
            <Skeleton className="mt-3 h-1.5 w-full" radius="full" />
            <div className="mt-4 grid gap-3 border-t border-line pt-4">
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-9 w-full" />
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
