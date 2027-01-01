import React from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, BookOpen, ExternalLink } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SinggahLogo from "@/components/SinggahLogo";

export const metadata = {
  title: "Tentang",
  description:
    "Mengenal SINGGAH — Al-Qur'an online yang sederhana, bebas iklan, privat di perangkat Anda, dengan terjemahan, Tafsir Kemenag RI, murattal 5 qari, dan pengingat ayat harian.",
};

const CAPABILITIES = [
  {
    num: "01",
    title: "114 Surat, Terjemahan & Pencarian Cepat",
    body: "Teks Arab standar Kemenag RI lengkap dengan transliterasi Latin dan terjemahan bahasa Indonesia. Cari langsung berdasarkan nama surat, nomor ayat seperti 2:255, atau topik yang sedang Anda renungkan.",
  },
  {
    num: "02",
    title: "Tiga Cara Membaca",
    body: "Baca ayat per ayat dalam mode Tilawah, ubah ke Mode Mushaf Fokus agar teks mengalir rapi seperti lembaran kitab, atau masuk ke mode Muraja'ah saat ingin melatih hafalan sendiri.",
  },
  {
    num: "03",
    title: "Tafsir Kemenag RI & Catatan Hati",
    body: "Setiap ayat disertai rujukan Tafsir Kemenag RI dan ruang Catatan Hati. Anda bisa menuliskan renungan, doa, atau pengingat pribadi yang tersimpan diam-diam di perangkat Anda.",
  },
  {
    num: "04",
    title: "Murattal 5 Qari & Ruang Khusyuk",
    body: "Simak lantunan per ayat maupun satu surat penuh dari lima pilihan qari, atur pengulangan rentang ayat untuk hafalan, atau buka Ruang Khusyuk dengan latar suara hujan, angin, dan malam.",
  },
  {
    num: "05",
    title: "Ayat Hari Ini & Pengingat Harian",
    body: "Satu ayat terkurasi berganti setiap hari di beranda. Aktifkan pengingat harian pada jam yang paling lapang bagi Anda, atau simpan ayat mana pun menjadi kartu 9:16 untuk dibagikan.",
  },
];

const PRINCIPLES = [
  {
    title: "Tanpa Iklan",
    body: "Tidak ada spanduk, pop-up, atau tautan sponsor yang memutus bacaan. Ruang ini dijaga tetap bersih.",
  },
  {
    title: "Privat di Perangkat",
    body: "Tidak perlu mendaftar atau masuk akun. Bacaan terakhir, bookmark, hafalan, dan catatan hati hanya tersimpan di browser Anda.",
  },
  {
    title: "Ringan & Bisa Offline",
    body: "Pasang SINGGAH ke layar utama ponsel (PWA). Surat yang pernah Anda buka tetap dapat dibaca saat koneksi tidak stabil.",
  },
];

export default function TentangPage() {
  return (
    <div className="min-h-screen transition-colors">
      <Navbar />

      <main className="max-w-3xl mx-auto px-4 sm:px-6 pt-6 sm:pt-10 pb-12 space-y-12">
        {/* Back Breadcrumb */}
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium ink-muted hover:ink-primary transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Daftar Surat</span>
          </Link>
        </div>

        {/* 1. Editorial Masthead & Plain-Spoken Introduction */}
        <header className="space-y-6 pb-10 border-b border-theme">
          <div className="flex items-center gap-3.5">
            <SinggahLogo variant="tile" size="lg" />
            <div className="leading-snug">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] ink-brass">
                Tentang SINGGAH
              </p>
              <p className="text-xs ink-muted mt-0.5">
                Tempat berhenti sejenak untuk membaca dan merenung.
              </p>
            </div>
          </div>

          <h1 className="font-editorial text-3xl sm:text-[42px] font-semibold tracking-tight ink-primary leading-[1.2] text-balance">
            Al-Qur&apos;an online untuk berhenti sejenak.
          </h1>

          <p className="text-sm sm:text-base ink-secondary leading-relaxed max-w-2xl">
            <strong className="ink-primary font-semibold">SINGGAH</strong> adalah Al-Qur&apos;an
            versi web yang dibuat sederhana: langsung baca 114 surat tanpa perlu daftar akun, tanpa
            gangguan iklan, dan tetap ringan dibuka di ponsel maupun laptop.
          </p>

          {/* Quiet Verse Epigraph */}
          <figure className="pt-4">
            <div className="rounded-2xl surface-card border border-theme px-5 py-5 sm:px-6 sm:py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <p className="font-editorial italic text-sm sm:text-[15px] ink-primary leading-relaxed">
                  &ldquo;Ingatlah, hanya dengan mengingat Allah hati menjadi tenteram.&rdquo;
                </p>
                <Link
                  href="/surat/13?ayat=28#ayat-28"
                  className="inline-flex items-center gap-1 text-xs font-medium ink-brass hover:underline"
                >
                  <span>QS. Ar-Ra&apos;d : Ayat 28</span>
                  <ArrowUpRight className="w-3 h-3" />
                </Link>
              </div>
              <p className="font-arabic text-2xl sm:text-[28px] ink-arabic shrink-0 leading-relaxed">
                أَلَا بِذِكْرِ اللّٰهِ تَطْمَئِنُّ الْقُلُوْبُ
              </p>
            </div>
          </figure>
        </header>

        {/* 2. Short Grounded Story: Why SINGGAH Exists */}
        <section className="space-y-4">
          <h2 className="font-editorial text-xl sm:text-2xl font-semibold ink-primary">
            Kenapa ruang ini dibuat
          </h2>
          <div className="space-y-4 text-sm sm:text-[15px] ink-secondary leading-[1.85]">
            <p>
              Sering kali kita hanya punya lima atau sepuluh menit di sela pekerjaan, saat
              menunggu, atau menjelang tidur untuk membaca beberapa ayat. Namun, banyak halaman
              Al-Qur&apos;an online dipenuhi iklan yang tiba-tiba muncul, tombol yang berdesakan,
              atau meminta akun sebelum bisa menandai bacaan.
            </p>
            <p>
              SINGGAH dibuat untuk mengembalikan rasa sederhana seperti saat membuka mushaf cetak.
              Pilihan tema <em>Kertas Mushaf</em> yang hangat, <em>Terang</em>, dan{" "}
              <em>Malam Teduh</em> disiapkan supaya mata tidak cepat lelah—cukup buka, baca dengan
              pelan, simpan penanda, lalu lanjutkan lagi kapan pun sempat.
            </p>
          </div>
        </section>

        {/* 3. Editorial Numbered List of Capabilities */}
        <section className="space-y-5">
          <div className="flex items-baseline justify-between gap-4 pb-3 border-b border-theme">
            <h2 className="font-editorial text-xl sm:text-2xl font-semibold ink-primary">
              Yang ada di dalam SINGGAH
            </h2>
            <span className="text-[11px] font-medium uppercase tracking-widest ink-muted shrink-0">
              5 Fitur Inti
            </span>
          </div>

          <ol className="divide-y divide-[var(--border-subtle)]">
            {CAPABILITIES.map((item) => (
              <li
                key={item.num}
                className="py-5 first:pt-2 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-6 items-baseline"
              >
                <div className="sm:col-span-4 flex items-baseline gap-3">
                  <span className="font-mono text-xs font-semibold ink-brass tabular-nums shrink-0">
                    {item.num}
                  </span>
                  <h3 className="font-editorial text-base font-semibold ink-primary leading-snug">
                    {item.title}
                  </h3>
                </div>
                <p className="sm:col-span-8 text-sm ink-secondary leading-relaxed pl-7 sm:pl-0">
                  {item.body}
                </p>
              </li>
            ))}
          </ol>
        </section>

        {/* 4. Three Simple Principles */}
        <section className="rounded-3xl surface-card border border-theme p-6 sm:p-8 space-y-6">
          <div className="space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] ink-brass">
              Prinsip Sederhana
            </p>
            <h2 className="font-editorial text-xl sm:text-2xl font-semibold ink-primary">
              Tiga hal yang selalu dijaga
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-2 border-t border-theme">
            {PRINCIPLES.map((p) => (
              <div key={p.title} className="space-y-1.5">
                <h3 className="text-sm font-semibold ink-primary">{p.title}</h3>
                <p className="text-xs sm:text-[13px] ink-secondary leading-relaxed">{p.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 5. Data Attribution & Quiet CTA */}
        <section className="rounded-3xl surface-elevated border border-theme p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-2 max-w-lg">
            <h2 className="font-editorial text-lg font-semibold ink-primary">
              Sumber Teks &amp; Pengembang
            </h2>
            <p className="text-xs sm:text-sm ink-secondary leading-relaxed">
              Seluruh teks Arab, terjemahan Indonesia, audio murattal, dan Tafsir Kemenag RI
              menggunakan API terbuka dari{" "}
              <a
                href="https://equran.id/apiv2"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-0.5 text-emerald-700 hover:underline font-medium"
              >
                <span>equran.id</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              . Aplikasi ini dikembangkan secara mandiri oleh{" "}
              <strong className="ink-primary font-semibold">Rifjan Jundila</strong> agar dapat
              diakses siapa saja tanpa biaya.
            </p>
          </div>

          <div className="flex flex-wrap sm:flex-col gap-2.5 shrink-0">
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#245640] text-white text-xs font-semibold transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Buka Daftar Surat</span>
            </Link>
            <Link
              href="/surat/1"
              className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl surface-card border border-theme hover:border-[var(--brand-brass)] ink-primary text-xs font-medium transition-colors"
            >
              <span>Mulai dari Al-Fatihah</span>
              <ArrowUpRight className="w-3.5 h-3.5 ink-brass" />
            </Link>
          </div>
        </section>

        <Footer compact />
      </main>
    </div>
  );
}
