import './laporan.css';

// Halaman buat dicetak: tanpa header, nav, atau toast. Loginnya tetap
// dijaga proxy.ts.
export default function PrintLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <main className="lp-halaman">{children}</main>;
}
