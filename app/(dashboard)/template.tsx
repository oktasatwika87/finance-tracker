// Template (bukan layout): di-remount tiap navigasi, jadi animasi masuk
// fade-up main lagi setiap pindah halaman. Layout persist = state Sidebar
// dll gak ke-reset.
//
// CSS keyframes, bukan Motion: langsung jalan begitu HTML tampil,
// gak nunggu JS hydrate. Lihat globals.css `.k-enter`.
export default function DashboardTemplate({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="k-enter">{children}</div>;
}
