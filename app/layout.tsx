import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { RegisterServiceWorker } from "@/components/RegisterServiceWorker";
import { MotionProvider } from "@/components/providers/MotionProvider";

// Inter variable menggantikan Geist. Dipasang sebagai --font-sans (lihat
// globals.css @theme inline). Inter punya tabel yang lebih konsisten
// untuk angka panjang — penting buat "Rp123.456.789" di kartu saldo.
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

// Dark-only. themeColor + colorScheme disatukan di sini (metadata deprecated
// di Next 16). viewportFit=cover biar konten bisa full-bleed sampai ke
// area notch di iPhone; statusBarStyle 'black' nyatu dengan kanvas
// tanpa risiko konten masuk ke bawah notch (black-translucent belum dites).
export const viewport: Viewport = {
  themeColor: "#070b14",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: {
    default: "Finance Tracker",
    template: "%s | Finance Tracker",
  },
  description:
    "Catat pemasukan, pantau pengeluaran, dan dapat insight singkat dari AI.",
  applicationName: "Finance Tracker",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  appleWebApp: {
    capable: true,
    title: "Keuanganku",
    statusBarStyle: "black",
  },
  formatDetection: { telephone: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-canvas text-fg">
        <RegisterServiceWorker />
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
