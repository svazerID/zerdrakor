Bangun ulang desain ZerDrakor berdasarkan design system dari skill **ui-ux-pro-max** (`--design-system "video streaming entertainment dark cinematic"`), disimpan di `design-system/zerdrakor/MASTER.md`.

## Arah desain (hasil skill)
- **Gaya:** Dark Mode (OLED). Kanvas hitam pekat `#000`, kartu `#0C0C0D`, aksen/CTA rose `#E11D48`, sekunder indigo `#1E1B4B` untuk panel dan garis.
- **Pola:** Hero-Centric, dengan satu CTA utama warna aksen.
- **Tipografi:** Inter untuk heading dan body (pairing "Modern Dark Cinema"). Outfit dihapus. Inter tetap self-hosted, tanpa Google Fonts (lihat DEPLOY.md).

## Perubahan
- **Token** (`app/globals.css`): palet baru didefinisikan sekali di `:root` (app memang dark-only). Ada token baru `accent-strong`, `secondary`, `ring`, utilitas `panel-indigo`/`glow-accent`, dan semua hex mentah di komponen diganti token.
- **Aksesibilitas dan interaksi** (prioritas 1–2 dari skill):
  - ring fokus keyboard global;
  - `prefers-reduced-motion` dihormati;
  - teks minimal 12px (`text-[9–11px]` → `text-xs`);
  - target sentuh ≥44px pada tombol hero, dot slide, watchlist kartu, menu/nav ponsel, dan tab jadwal;
  - `aria-current`/`aria-expanded`/`aria-pressed`;
  - link "Lihat Semua", panah baris, dan overlay play kartu tidak lagi hover-only.
- **Hero:** rotasi otomatis kini bisa dijeda, dan berhenti saat hover, fokus, atau reduced motion. CTA utama berwarna rose; "Info" menjadi tombol sekunder.
- **Kartu:** poster 2:3, badge episode dan rating, tombol watchlist dipindah keluar dari `<Link>` agar tidak ada elemen interaktif bersarang.
- **Beranda:** skeleton saat memuat (menahan ruang, tanpa layout shift), tombol "Coba lagi" saat gagal, kartu genre bergaya panel indigo.
- **Perbaikan data dan bug yang ikut terlihat:**
  - **Rating:** sebagian judul di sumber memakai skala 100 (77.4), sehingga film Hong Kong selalu jadi unggulan #1. Sekarang dinormalisasi ke skala 10 di `lib/server/drakor-api.ts`.
  - **Badge jadwal:** badge "Sudah Tayang"/"Segera Tayang" sebelumnya tak terbaca karena warna teks sama dengan latarnya.
- **Skill** `.claude/skills/ui-ux-pro-max` ikut di-commit (commit terpisah), supaya tim bisa memakai dan menghasilkan ulang design system yang sama.

## Verification
- `tsc --noEmit` lolos. ESLint tidak memunculkan error baru; 3 error `setState in effect` sudah ada di `main` (halaman detail, watch, search palette).
- Dicek di dev server dengan data live, desktop 1440px dan ponsel 390px, tanpa scroll horizontal:
  - tombol jeda hero berfungsi;
  - fokus Tab menampilkan ring putih;
  - unggulan kini drakor Korea rating 9.2.

| Desktop | |
|---|---|
| ![hero](https://api.hoplite.sh/api/attachments/f65d1c798eb24174a529ded856bccb52?w=1440&h=900) | ![jadwal+genre](https://api.hoplite.sh/api/attachments/5ff1b85353dd4137bf3199875bc4b42a?w=1440&h=900) |
| ![katalog](https://api.hoplite.sh/api/attachments/0b865a19322f46aab882d7857f74757d?w=1440&h=900) | |

Ponsel:

<img width="200" src="https://api.hoplite.sh/api/attachments/9498ea0a07fa4705b5fa93f6bf4a47f4?w=390&h=844"> <img width="200" src="https://api.hoplite.sh/api/attachments/1c6b500b6c4449e7a8f680bb77a58f38?w=390&h=844"> <img width="200" src="https://api.hoplite.sh/api/attachments/e8cc9af6de6b47da94e471a9c800cdb3?w=390&h=844">
