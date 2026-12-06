Beranda kini mengikuti susunan landing page Netflix: hero → Top 10 → baris konten → alasan nonton → FAQ → CTA penutup.

## Perubahan
- **Hero**: baris "Gratis. Tanpa daftar, tanpa langganan." di atas tombol (padanan "Starts at $8.99. Cancel anytime.").
- **Top 10 Drakor Minggu Ini** (`components/top-ten-row.tsx`): nomor besar berkontur di samping poster, dari peringkat mingguan; memakai judul unggulan bila peringkat gagal dimuat. Menggantikan kotak peringkat di samping jadwal, sehingga jadwal tayang kini selebar halaman.
- **Alasan Nonton di ZerDrakor** (`components/reasons-to-join.tsx`): empat kartu gradasi ala "More Reasons to Join".
- **Pertanyaan Umum** (`components/faq-accordion.tsx`): enam FAQ, accordion satu-terbuka, ikon + berputar jadi ×.
- **CTA penutup** (`components/closing-cta.tsx`): situs tanpa akun, jadi isian email Netflix diganti pencarian judul/aktor yang membuka `/katalog?q=…`.

## Verification
- `tsc --noEmit` dan eslint lolos (hanya peringatan `<img>` yang sudah ada).
- Dicek di dev server dengan data live, desktop 1440px dan ponsel 390px (tanpa scroll horizontal). FAQ hanya membuka satu item; CTA "queen" → `/katalog?q=queen`.

Desktop:

![Top 10](https://api.hoplite.sh/api/attachments/8f1bf135345c4b56af0b5c43ea486105?w=1440&h=900)
![Alasan + FAQ](https://api.hoplite.sh/api/attachments/ce22ae4268b0459caa39d91d8c58ecab?w=1440&h=900)
![CTA](https://api.hoplite.sh/api/attachments/fab04815de6247ff9d835b5ebd2e5e9a?w=1440&h=900)

Ponsel:

<img width="200" alt="Hero + Top 10" src="https://api.hoplite.sh/api/attachments/57bfcd3497104d6f8378b58329cc7818?w=390&h=844"> <img width="200" alt="Alasan" src="https://api.hoplite.sh/api/attachments/3cf55117dd804eb7aa74264e10bb668e?w=390&h=844"> <img width="200" alt="FAQ" src="https://api.hoplite.sh/api/attachments/eac4694800974a7ea9190b1080418c4d?w=390&h=844"> <img width="200" alt="CTA" src="https://api.hoplite.sh/api/attachments/5c678a6bd2ff46da96ca9fc6bd57b90f?w=390&h=844">
