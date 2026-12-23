import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  // / ke /dashboard (307 temporary).
  //
  // Alasan: app/page.tsx udah dihapus. Tanpa redirect di sini, request
  // ke root bakal 404. Tapi kita gak mau hardcode auth logic di config
  // (gak punya akses ke Supabase session di sini). Jadi redirect statis
  // aja ke /dashboard, dan biarkan proxy.ts yang nentuin: kalau udah
  // login, render dashboard; kalau belum, redirect ke /login.
  //
  // permanent: false artinya 307 (temporary, gak di-cache browser/CDN).
  // Pakai 307 bukan 302 supaya method request tetep ke-preserve (lihat
  // docs/01-app/03-api-reference/05-config/01-next-config-js/redirects.md).
  async redirects() {
    return [
      {
        source: "/",
        destination: "/dashboard",
        permanent: false,
      },
    ];
  },
  // Halaman ini gak pernah perlu dibuka di dalam iframe situs lain.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
