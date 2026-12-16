import type { CSSProperties, ReactNode } from 'react';
import { AuthEmailProvider } from '@/components/auth/AuthEmailContext';
import { Card } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';
import type { IconName } from '@/components/ui/Icon';
import { Logo } from '@/components/ui/Logo';
import { Stat } from '@/components/ui/Stat';

// Tiga penjelasan singkat buat orang yang baru buka halaman ini.
const FITUR: { icon: IconName; teks: string }[] = [
  {
    icon: 'transaksi',
    teks: 'Catat pemasukan dan pengeluaran per kategori, dari HP atau komputer.',
  },
  {
    icon: 'beranda',
    teks: 'Lihat pengeluaran bulan ini dibanding bulan lalu, sampai tanggal yang sama.',
  },
  {
    icon: 'analisis',
    teks: 'Minta Analisis singkat dari ringkasan 30 hari terakhir. Catatan transaksimu tidak ikut dikirim.',
  },
];

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <AuthEmailProvider>
      <div className="flex min-h-dvh flex-col bg-canvas text-fg">
        <header className="flex h-(--header-h) shrink-0 items-center gap-2.5 px-4 md:h-auto md:px-8 md:py-6">
          <Logo />
          <span className="text-[18px] font-bold leading-6 tracking-[-0.01em]">
            Keuanganku
          </span>
        </header>

        <main className="flex flex-1 flex-col px-4 pt-10 pb-6 md:px-8 md:pt-6 md:pb-18">
          <div className="mx-auto grid w-full max-w-(--content-max) flex-1 grid-cols-1 items-stretch gap-4 lg:grid-cols-12 lg:items-center">
            {/* Kolom kiri cuma muncul di desktop. */}
            <section
              aria-label="Tentang Keuanganku"
              className="hidden min-w-0 gap-8 lg:col-span-6 lg:grid"
            >
              <div className="auth-masuk-kiri min-w-0" style={{ '--i': 0 } as CSSProperties}>
                <Card>
                  <Stat
                    label="Pengeluaran bulan ini"
                    value={2346500}
                    size="l"
                    delta={{
                      direction: 'down',
                      text: 'Rp 264.800 lebih hemat dari bulan lalu',
                    }}
                    note="Contoh tampilan"
                  />
                </Card>
              </div>

              <ul className="grid list-none gap-4 px-2">
                {FITUR.map((fitur, i) => (
                  <li
                    key={fitur.icon}
                    className="auth-masuk-kiri grid grid-cols-[20px_minmax(0,1fr)] gap-3 text-body text-fg-muted"
                    style={{ '--i': i + 1 } as CSSProperties}
                  >
                    <Icon name={fitur.icon} size={20} />
                    <span>{fitur.teks}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="mx-auto w-full max-w-[440px] min-w-0 lg:mx-0 lg:max-w-none lg:col-span-5 lg:col-start-8">
              {children}
            </section>
          </div>
        </main>
      </div>
    </AuthEmailProvider>
  );
}
