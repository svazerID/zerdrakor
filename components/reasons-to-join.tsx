import React from 'react';

const REASONS = [
  {
    title: 'Di layar mana saja',
    body: 'Ponsel, tablet, laptop, sampai Smart TV lewat browser. Tanpa aplikasi tambahan.',
  },
  {
    title: 'Sub Indo, tiap hari',
    body: 'Episode baru tvN, SBS, JTBC, dan lainnya hadir cepat dengan subtitle Indonesia.',
  },
  {
    title: 'Watchlist tanpa akun',
    body: 'Simpan drakor favorit dan lanjutkan tontonan langsung di perangkatmu.',
  },
  {
    title: 'Gratis, betul-betul',
    body: 'Tidak perlu kartu kredit, tidak ada yang perlu dibatalkan. Pilih judul, lalu putar.',
  },
];

// Daftar alasan bernomor dengan garis tipis, sengaja tanpa ikon atau
// kartu bergradasi agar terasa editorial.
export function ReasonsToJoin() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6" aria-labelledby="reasons-heading">
      <h2 id="reasons-heading" className="text-3xl sm:text-4xl text-ink mb-6">
        Kenapa nonton di sini
      </h2>
      <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8">
        {REASONS.map(({ title, body }, i) => (
          <li key={title} className="border-t border-line-strong pt-4 pb-6">
            <span className="font-display text-2xl text-accent tabular-nums" aria-hidden="true">
              {String(i + 1).padStart(2, '0')}
            </span>
            <h3 className="mt-2 text-base font-semibold text-ink">{title}</h3>
            <p className="mt-1.5 text-sm text-mute leading-relaxed max-w-xs">{body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
