Desain ulang ZerDrakor dengan arah visual yang lebih khas: suasana **ruang bioskop yang hangat dan editorial**, bukan template "dark mode + aksen neon" yang generik. Dasarnya adalah design system dari skill **ui-ux-pro-max** (`design-system/zerdrakor/MASTER.md`), lalu palet dan tipografinya diganti.

## Arah desain
- **Palet:** kanvas hitam hangat `#0D0C0B`, teks warna kertas `#F3EEE6`, dan satu aksen **seladon** `#8FC5AD` (hijau keramik Goryeo) dengan teks gelap di atasnya (`on-accent`). Amber `#E3B25A` hanya dipakai untuk rating.
- **Tipografi:** heading memakai **Instrument Serif**, disimpan lokal di `app/fonts` dengan lisensi OFL; body tetap Inter. Build tidak bergantung pada Google Fonts.
- **Tanpa ornamen generik:** glow, panel indigo, gradasi berwarna, dan pill dihapus. Sebagai gantinya dipakai garis tipis, metadata dengan pemisah `/`, indikator slide berupa garis, dan nomor Top 10 serif berkontur.

## Perubahan
- **Token** (`app/globals.css`): semua warna lewat token semantik di `:root`, karena app ini dark-only. Utilitas `row-gutter` membuat baris carousel full-bleed sejajar dengan kontainer konten.
- **Komponen:** palet baru dipakai di:
  - hero, kartu, Top 10, jadwal, genre, alasan bergabung, FAQ, dan CTA penutup;
  - navbar, navigasi bawah ponsel, footer, dan palet pencarian;
  - halaman katalog, jadwal, peringkat, detail, watch, dan watchlist.
- **Aksesibilitas:**
  - ring fokus global;
  - `prefers-reduced-motion` dihormati;
  - teks minimal 12px dan target sentuh minimal 44px;
  - `aria-current`, `aria-expanded`, dan `aria-pressed`;
  - rotasi hero bisa dijeda.
- **Data:**
  - rating skala 100 dinormalisasi ke skala 10;
  - sinopsis dibersihkan dari blok metadata sebelum judul "Synopsis"/"Sinopsis" dan dari entitas HTML.
- **Skill:** `.claude/skills/ui-ux-pro-max` ikut di-commit dalam commit terpisah.

## Verification
- `tsc --noEmit` lolos.
- ESLint masih menunjukkan 3 error dan 12 peringatan, sama seperti sebelum perubahan. Ketiga error `setState in effect` sudah ada di `main`.
- Dicek di dev server dengan data live pada desktop 1440px dan ponsel 390px. `scrollWidth` bernilai 390, jadi tidak ada scroll horizontal.

| Desktop | |
|---|---|
| ![hero](https://api.hoplite.sh/api/attachments/db9e4d8fc31c46c8a3985f4eceb7895a?w=1440&h=900) | ![baris](https://api.hoplite.sh/api/attachments/a09a0dfdadb54e7992facbec42f5dc1e?w=1440&h=900) |
| ![jadwal](https://api.hoplite.sh/api/attachments/bd876d992139444680dbed5c0ef5caa2?w=1440&h=900) | |

| Ponsel | |
|---|---|
| ![hero ponsel](https://api.hoplite.sh/api/attachments/0df4dcf09c9f4d7888f4e4385eb33b63?w=390&h=844) | ![baris ponsel](https://api.hoplite.sh/api/attachments/b982915a4bbf4dbab5d09799ec14a6fb?w=390&h=844) |
