import { SectionTabs } from '@/components/layout/SectionTabs';

// Dipakai bareng Anggaran dan Rekap. Tabnya di layout, bukan di tiap
// halaman, biar pill-nya bisa geser waktu pindah.
export default function AnggaranLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <div className="px-4 pt-4 md:px-8 md:pt-8">
        <SectionTabs />
      </div>
      {children}
    </>
  );
}
