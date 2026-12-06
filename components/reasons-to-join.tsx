import React from 'react';
import { Tv, Zap, Bookmark, ShieldCheck } from 'lucide-react';

const REASONS = [
  {
    title: 'Nonton di layar mana saja',
    body: 'Ponsel, tablet, laptop, sampai Smart TV lewat browser. Tanpa aplikasi tambahan.',
    icon: Tv,
  },
  {
    title: 'Sub Indo, update tiap hari',
    body: 'Episode baru tvN, SBS, JTBC, dan lainnya hadir cepat dengan subtitle Indonesia.',
    icon: Zap,
  },
  {
    title: 'Watchlist tanpa daftar',
    body: 'Simpan drakor favorit dan lanjutkan tontonan langsung di perangkatmu.',
    icon: Bookmark,
  },
  {
    title: 'Gratis, tanpa langganan',
    body: 'Tidak perlu kartu kredit, tidak ada yang perlu dibatalkan. Tinggal pilih dan putar.',
    icon: ShieldCheck,
  },
];

// "More Reasons to Join" ala Netflix: empat kartu gradasi biru-ungu
// dengan judul singkat dan satu kalimat penjelasan.
export function ReasonsToJoin() {
  return (
    <section className="max-w-7xl mx-auto px-3 sm:px-6">
      <h2 className="text-lg sm:text-xl font-bold tracking-tight text-ink mb-3">
        Alasan Nonton di ZerDrakor
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {REASONS.map(({ title, body, icon: Icon }) => (
          <div
            key={title}
            className="relative flex flex-col min-h-[180px] sm:min-h-[220px] rounded-xl p-5 overflow-hidden bg-gradient-to-br from-[#192247] to-[#210e17]"
          >
            <h3 className="text-lg sm:text-xl font-bold text-white leading-snug">{title}</h3>
            <p className="mt-2 text-sm text-white/70 leading-relaxed">{body}</p>
            <Icon
              aria-hidden="true"
              className="mt-auto self-end w-11 h-11 text-accent-soft drop-shadow-[0_0_14px_rgba(229,9,20,0.45)]"
            />
          </div>
        ))}
      </div>
    </section>
  );
}
