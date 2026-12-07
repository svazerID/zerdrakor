Lanjutan #2: bahasa visual editorial (hitam hangat, seladon, heading Instrument Serif) kini dipakai di **semua halaman**, bukan hanya beranda.

## Perubahan
- **Primitif bersama** (`components/page-kit.tsx`):
  - judul halaman serif besar di atas garis tipis;
  - tab teks bergaris bawah, menggantikan pill;
  - empty state polos;
  - `MetaLine` (metadata `a / b / c` yang melewati bagian kosong);
  - label episode yang membuang judul drama yang berulang ("BOSS RIIZE Eps 01" → "Episode 1").
- **Katalog:**
  - pencarian bergaris bawah, filter format/status berupa tab, dan genre sebagai tautan teks (bisa digeser ke samping di ponsel);
  - skeleton saat memuat dan grid 5 kolom;
  - pager ringkas di atas dan bawah grid;
  - setiap perubahan filter kembali ke halaman 1.
- **Jadwal:** gaya TV guide per hari (nama hari serif di kiri, daftar di kanan). Jam hanya tampil bila nilainya benar-benar jam. Tombol "Simulasi gagal" diganti state error sungguhan dengan tombol coba lagi.
- **Peringkat:**
  - tiga teratas berupa poster besar dengan angka serif berkontur, sisanya daftar bernomor;
  - podium emas/perak dihapus;
  - label tab jujur ("Terbaru", "Rating") karena sumber tidak punya grafik harian atau bulanan;
  - "0 tayangan" disembunyikan.
- **Detail:**
  - backdrop asli (tanpa blur) dan tombol aksi di samping judul;
  - sinopsis sebagai prosa dan fakta dalam daftar definisi;
  - episode bernomor dalam dua kolom (24 pertama, lalu "Tampilkan semua");
  - judul alternatif disembunyikan bila sama dengan judul utama.
- **Tonton:**
  - kontrol player dalam satu baris tipis (episode sebelum/berikutnya, server, tab baru, mode lebar);
  - daftar episode samping menyorot episode aktif dan otomatis bergulir ke sana;
  - tombol "Simulasi Offline" dan toggle subtitle yang tidak berfungsi dihapus.
- **Lainnya:**
  - watchlist, 404, dan palet pencarian memakai komponen yang sama;
  - kartu poster kini bersih tanpa badge (metadata satu baris di bawah), dan bookmark muncul saat hover di desktop;
  - footer sejajar dengan kolom konten.

## Verification
- `tsc --noEmit` lolos.
- ESLint masih 3 error dan 12 peringatan, sama persis dengan `main`. Error `setState in effect` itu sudah ada sebelumnya.
- Dicek di dev server dengan data live, desktop 1440px dan ponsel 390px. `scrollWidth` = 390 di katalog, jadwal, peringkat, detail, tonton, dan watchlist, jadi tidak ada scroll horizontal.

| Desktop | |
|---|---|
| ![katalog](https://api.hoplite.sh/api/attachments/376d5279cf2543ed91cc96544e8c69fb?w=1440&h=900) | ![detail](https://api.hoplite.sh/api/attachments/1b15077676bd456daacbc857776569d0?w=1440&h=900) |
| ![episode](https://api.hoplite.sh/api/attachments/0973526850cd4a3da227af1bbae54a42?w=1440&h=900) | ![jadwal](https://api.hoplite.sh/api/attachments/cc39821b558047bcaed998228260bebe?w=1440&h=900) |
| ![peringkat](https://api.hoplite.sh/api/attachments/b300332ea7ab40cd9129a725b5b6b073?w=1440&h=900) | ![tonton](https://api.hoplite.sh/api/attachments/4b7926dabb8c42a59ec70290afc09d1e?w=1440&h=900) |
| ![404](https://api.hoplite.sh/api/attachments/aa50c0bc999b4d4a83ae96d18d36c374?w=1440&h=900) | |

| Ponsel | | |
|---|---|---|
| ![detail](https://api.hoplite.sh/api/attachments/aacb99bcb84a4d3da980dbdaabfa5bd7?w=390&h=844) | ![jadwal](https://api.hoplite.sh/api/attachments/b8496fe5d26547df843f9c80a26df107?w=390&h=844) | ![tonton](https://api.hoplite.sh/api/attachments/1600e304dcd946f8be275ef75ecd1fcf?w=390&h=844) |
