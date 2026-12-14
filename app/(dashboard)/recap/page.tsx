import { EmptyState } from '@/components/ui/EmptyState';

export const metadata = {
  title: 'Rekap',
};

// Halaman sementara. Isi rekap bulanan dikerjakan di tahap berikutnya.
export default function RecapPage() {
  return (
    <div className="px-4 md:px-6 py-5 md:py-6 max-w-[800px] mx-auto">
      <h1 className="mt-0 mb-5 text-[22px] font-semibold tracking-tight">
        Rekap
      </h1>

      <EmptyState
        illustration="target"
        title="Rekap bulanan sedang disiapkan"
      />
    </div>
  );
}
