import Script from "next/script";
import "./globals.css";
import PWAInstallBanner from "@/components/PWAInstallBanner";
import DailyNotificationBootstrap from "@/components/DailyNotificationBootstrap";

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "https://singgah.app"),
  title: {
    default: "SINGGAH — Tempat Berhenti Sejenak untuk Membaca dan Merenung",
    template: "%s — SINGGAH",
  },
  applicationName: "SINGGAH",
  description:
    "SINGGAH — Tempat berhenti sejenak untuk membaca dan merenung. Ruang baca Al-Qur'an digital yang tenang dengan teks Arab standar Kemenag RI, terjemahan, murattal 5 qari, mode mushaf fokus, hafalan muraja'ah, catatan tadabbur pribadi, dan pengingat ayat harian.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "SINGGAH",
  },
  openGraph: {
    title: "SINGGAH — Tempat Berhenti Sejenak untuk Membaca dan Merenung",
    description:
      "Ruang baca Al-Qur'an digital yang tenang dan bebas iklan dengan tafsir Kemenag RI, murattal 5 qari, mode mushaf fokus, dan pengingat ayat harian.",
    siteName: "SINGGAH",
    locale: "id_ID",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "SINGGAH — Tempat berhenti sejenak untuk membaca dan merenung",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "SINGGAH — Membaca & Merenung",
    description:
      "Tempat berhenti sejenak untuk membaca dan merenung. Ruang baca Al-Qur'an digital bebas iklan.",
    images: ["/og-image.png"],
  },
  icons: {
    icon: [
      { url: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#1B4332",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" className="scroll-smooth" suppressHydrationWarning>
      <head>
        <meta name="color-scheme" content="light dark" />
      </head>
      <body className="antialiased min-h-screen selection:bg-emerald-800/15 selection:text-emerald-950">
        <Script src="/theme-init.js" strategy="beforeInteractive" />
        <DailyNotificationBootstrap />
        <PWAInstallBanner />
        {children}
      </body>
    </html>
  );
}
