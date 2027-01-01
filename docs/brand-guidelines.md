# Brand Guidelines — SINGGAH

## 1. Identitas Inti

- **Nama Brand**: `SINGGAH`
- **Tagline Resmi**: *Tempat berhenti sejenak untuk membaca dan merenung.*
- **Tagline Pendek (UI / Masthead)**: `Membaca & Merenung`
- **Posisi**: Ruang baca Al-Qur'an digital yang tenang, bebas iklan, dan fokus pada tilawah, tafsir Kemenag RI, muraja'ah hafalan, serta tadabbur harian.

## 2. Filosofi Logo — Minimalist Sanctuary

Logo **SINGGAH** memadukan empat makna dalam satu siluet geometris minimalis:

1. **Lengkungan Mihrab (Arch)** — Melambangkan ruang teduh (*sanctuary*) sebagai tempat berhenti sejenak di tengah kesibukan.
2. **Lengkungan Bawah Mushaf Terbuka** — Dua helai halaman yang mekar seimbang dari pusat, menandakan aktivitas membaca Al-Qur'an.
3. **Dua Pilar Tanda Jeda (`| |`)** — Simbol universal *pause* di jantung mihrab: ajakan untuk melambat dan mengambil napas tenang.
4. **Titik Intan Kuningan (Apex Diamond)** — Cahaya perenungan (*tadabbur*) di puncak gerbang.

### Aset Logo Resmi
- Master Mark SVG: `public/brand/singgah-logo-mark.svg`
- Master Tile SVG: `public/brand/singgah-logo-tile.svg`
- Komponen React: `src/components/SinggahLogo.js` (`variant="lockup" | "tile" | "mark"`)
- PWA Icons: `public/icons/icon-192x192.png`, `icon-512x512.png`, `maskable-icon-512x512.png`, `apple-touch-icon.png`, `badge-72x72.png`
- Social Share (OpenGraph): `public/og-image.png` (`1200×630`)

## 3. Palet Warna Brand

| Token | Hex | Peran |
|---|---|---|
| Forest Deep (`--brand-forest`) | `#1B4332` | Warna primer, latar logo tile, CTA utama, tema PWA |
| Emerald Calm (`--brand-emerald`) | `#2D6A4F` | Aksen interaktif, status aktif, sorotan ayat |
| Heritage Brass (`--brand-brass`) | `#9A7B4F` / `#D4B680` | Aksen kehormatan (intan logo, label ayat, penanda surat) |
| Kertas Mushaf (`--bg-canvas`) | `#F7F4EC` | Latar default hangat seperti kertas mushaf arsip |
| Ivory Surface (`--bg-surface`) | `#FFFEFA` | Permukaan kartu baca |
| Malam Teduh (`dark --bg-canvas`) | `#111613` | Latar mode malam ramah mata |
| Charcoal Ink (`--ink-primary`) | `#1C1917` | Tipografi utama |

## 4. Tipografi

- **Display / Editorial Serif**: `Lora` — Judul utama, wordmark `SINGGAH` (uppercase, tracking `0.14em`), kutipan.
- **Mushaf Arabic**: `Amiri` — Teks ayat Al-Qur'an (weight `400`, `line-height: 2.35–2.6` agar harakat selalu bersih).
- **UI & Body Sans**: `Plus Jakarta Sans` — Navigasi, terjemahan, kontrol, dan informasi sekunder.

## 5. Suara Brand (Tone of Voice)

- **Tenang & Menyambut**: Mengajak berhenti sejenak, bukan mendesak atau menakut-nakuti.
- **Jernih & Berwibawa**: Bahasa Indonesia yang rapi, hangat, menghindari jargon marketing berlebihan.
- **Fokus & Privat**: Menekankan ketenangan tanpa iklan, tanpa akun wajib, dan privasi penuh di perangkat pengguna.
