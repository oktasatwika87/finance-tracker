import { Logo } from '@/components/ui/Logo';

// Header buat halaman tanpa navigasi: Masuk, Daftar, dan Offline.
export function HeaderLogo() {
  return (
    <header className="flex h-(--header-h) shrink-0 items-center gap-2.5 px-4 md:h-auto md:px-8 md:py-6">
      <Logo />
      <span className="text-[18px] font-bold leading-6 tracking-[-0.01em]">
        Keuanganku
      </span>
    </header>
  );
}
