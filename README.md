# SINGGAH

> **Tempat berhenti sejenak untuk membaca dan merenung.**

**SINGGAH** adalah ruang baca Al-Qur'an digital (PWA) yang tenang, privat, dan bebas iklan — dibangun dengan Next.js (App Router) dan sumber teks Arab, terjemahan, serta Tafsir Kemenag RI dari [equran.id](https://equran.id/apiv2).

## Fitur Utama

- **114 Surat & Pencarian Cerdas**: Cari berdasarkan nama surat, pola `surat:ayat` (mis. `2:255`), atau topik kehidupan (ketenangan, sabar, rezeki, keluarga).
- **3 Mode Membaca**: Tilawah Per-Ayat, **Mode Mushaf Fokus**, dan **Muraja'ah Hafalan** dengan pelacakan status *mutqin/proses* lokal.
- **Tafsir Kemenag RI & Catatan Hati**: Baca tafsir lengkap, intisari hikmah, dan simpan jurnal tadabbur pribadi di perangkat Anda.
- **Murattal 5 Qari & Ruang Khusyuk**: Audio per-ayat/per-surat, ulangi rentang ayat, Picture-in-Picture, dan suara alam (hujan, angin, malam).
- **Kartu Ayat 9:16**: Buat dan bagikan kartu ayat estetik beridentitas SINGGAH ke WhatsApp atau Instagram Story.
- **Notifikasi Ayat Hari Ini (Dual-Layer)**:
  - **Layer 1 (Aktif Langsung — PWA/SW Lokal)**: Pengingat ayat harian dengan pilihan jam, tombol uji coba, catch-up otomatis saat app aktif, dan *Periodic Background Sync* pada Android Chrome PWA.
  - **Layer 2 (True Background Web Push + Cron)**: Siap aktif penuh saat deploy (notifikasi tiba walau browser tertutup, mendukung Android, Desktop, dan iOS 16.4+ PWA).
- **3 Tema Bacaan**: Kertas Mushaf (default hangat), Terang Bersih, dan Malam Teduh.

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000).

> **Catatan Service Worker PWA**: `@ducanh2912/next-pwa` menonaktifkan Service Worker saat `npm run dev`. Untuk menguji Service Worker notifikasi (`notificationclick`, `push`, `periodicsync`) secara penuh, jalankan build produksi:
> ```bash
> npm run build && npm run start
> ```

## Mengaktifkan Notifikasi Web Push (Layer 2 — Background)

1. Salin `.env.example` menjadi `.env.local`.
2. Generate pasangan kunci VAPID:
   ```bash
   npx web-push generate-vapid-keys
   ```
3. Isi variabel berikut di environment deploy (Vercel / VPS):
   - `NEXT_PUBLIC_VAPID_PUBLIC_KEY`
   - `VAPID_PRIVATE_KEY`
   - `VAPID_SUBJECT` (contoh: `mailto:hello@singgah.app`)
   - `CRON_SECRET` (string acak panjang untuk mengamankan `/api/cron/daily-verse`)
   - `UPSTASH_REDIS_REST_URL` & `UPSTASH_REDIS_REST_TOKEN` (jika deploy di serverless Vercel; kosongkan jika deploy di VPS/Node karena otomatis memakai `.data/push-subscriptions.json`).
4. Jadwal cron:
   - File `vercel.json` sudah kompatibel dengan **Vercel Hobby (gratis)** dengan jadwal harian `0 0 * * *` (00:00 UTC = **07:00 WIB** / 08:00 WITA / 09:00 WIT) ke `/api/cron/daily-verse?mode=daily` sehingga seluruh pelanggan menerima Ayat Hari Ini 1×/hari tanpa ada yang terlewat.
   - Jika ingin pengiriman presisi mengikuti jam pilihan masing-masing pengguna (per jam), gunakan cron eksternal gratis (mis. GitHub Actions / cron-job.org / crontab VPS) yang memanggil `/api/cron/daily-verse` (tanpa `?mode=daily`) setiap jam dengan header `Authorization: Bearer <CRON_SECRET>`.

## Brand & Aset Marketing

- Panduan Brand & Logo: [docs/brand-guidelines.md](docs/brand-guidelines.md)
- Aset 4 Feed Instagram (1 Hero Full + 3 Feed seri selaras, `1080×1350`): `marketing/instagram/`
