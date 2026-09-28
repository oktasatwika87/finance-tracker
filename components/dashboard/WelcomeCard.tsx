import Link from 'next/link';
import { PenLine, BarChart3, Sparkles, ArrowRight } from 'lucide-react';
import { Card } from '@/components/ui/Card';

const STEPS = [
  {
    icon: PenLine,
    title: 'Catat transaksi',
    body: 'Mulai dari yang paling simpel — kopi, transport, atau pemasukan bulanan.',
  },
  {
    icon: BarChart3,
    title: 'Lihat polanya',
    body: 'Grafik di dashboard ngerangkum ke mana uang kamu pergi tiap bulan.',
  },
  {
    icon: Sparkles,
    title: 'Minta analisis AI',
    body: 'Setelah beberapa transaksi, AI kasih insight singkat yang bisa langsung dipakai.',
  },
];

// Sambutan untuk user baru (0 transaksi). Kartu ini yang pertama
// dilihat recruiter yang daftar akun baru, jadi harus jelas & actionable.
export function WelcomeCard() {
  return (
    <Card>
      <div className="text-[13px] text-fg-muted">Mulai dari sini</div>
      <h2 className="mt-1 mb-1 text-[20px] font-semibold tracking-tight">
        Mulai dari transaksi pertama
      </h2>
      <p className="mt-0 mb-4 text-sm text-fg-muted">
        Tiga langkah kecil buat ngeliat pola keuanganmu sendiri.
      </p>

      <ol className="m-0 p-0 list-none flex flex-col gap-3">
        {STEPS.map((step, i) => {
          const Icon = step.icon;
          return (
            <li key={step.title} className="flex items-start gap-3">
              <span
                aria-hidden
                className="shrink-0 w-9 h-9 rounded-full bg-surface-sunken border border-line flex items-center justify-center"
              >
                <Icon className="w-4 h-4 text-fg-muted" />
              </span>
              <div className="min-w-0">
                <div className="text-sm font-medium text-fg">
                  {i + 1}. {step.title}
                </div>
                <div className="text-[13px] text-fg-muted leading-relaxed">
                  {step.body}
                </div>
              </div>
            </li>
          );
        })}
      </ol>

      <Link
        href="/transactions"
        className="mt-5 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-[var(--radius-control)] bg-brand text-on-brand text-sm font-semibold transition-transform active:scale-[0.97] no-underline"
      >
        Catat transaksi pertama
        <ArrowRight className="w-4 h-4" aria-hidden />
      </Link>
    </Card>
  );
}
