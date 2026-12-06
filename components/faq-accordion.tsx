'use client';

import React, { useState } from 'react';
import { Plus } from 'lucide-react';

const FAQS = [
  {
    q: 'Apa itu ZerDrakor?',
    a: 'ZerDrakor adalah tempat nonton drama Korea (drakor) dan film Korea dengan subtitle Indonesia. Kamu bisa menjelajah katalog, melihat jadwal tayang, dan langsung memutar episode dari browser.',
  },
  {
    q: 'Berapa biaya nonton di ZerDrakor?',
    a: 'Gratis. Tidak ada paket, langganan, atau kartu kredit yang perlu didaftarkan.',
  },
  {
    q: 'Di mana saya bisa menonton?',
    a: 'Di perangkat apa pun yang punya browser: ponsel, tablet, laptop, komputer, atau Smart TV. Riwayat tontonan dan watchlist tersimpan di perangkat yang kamu pakai.',
  },
  {
    q: 'Apakah perlu membuat akun?',
    a: 'Tidak. Watchlist dan "Lanjutkan Menonton" bekerja tanpa akun. Karena disimpan di browser, data itu akan hilang bila kamu menghapus data situs.',
  },
  {
    q: 'Drakor apa saja yang bisa ditonton?',
    a: 'Serial ongoing dan tamat dari tvN, SBS, JTBC, KBS2, MBC, ENA, Netflix, dan lainnya, ditambah film layar lebar Korea. Buka Katalog untuk menyaring berdasarkan genre, tipe, dan status.',
  },
  {
    q: 'Kapan episode baru rilis?',
    a: 'Episode baru biasanya muncul tidak lama setelah tayang di Korea. Cek halaman Jadwal Tayang untuk hari dan jam tayang setiap drama.',
  },
];

// FAQ accordion ala Netflix: panel abu besar, ikon + berputar jadi ×,
// hanya satu jawaban terbuka sekaligus.
export function FaqAccordion() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-[1fr_2fr] gap-6 lg:gap-12" aria-labelledby="faq-heading">
      <h2 id="faq-heading" className="text-3xl sm:text-4xl text-ink">
        Pertanyaan umum
      </h2>
      <div className="border-t border-line-strong">
        {FAQS.map((item, i) => {
          const isOpen = open === i;
          return (
            <div key={item.q} className="border-b border-line-strong">
              <button
                onClick={() => setOpen(isOpen ? null : i)}
                aria-expanded={isOpen}
                aria-controls={`faq-panel-${i}`}
                className="group w-full flex items-center justify-between gap-4 text-left py-5"
              >
                <span className="text-base sm:text-lg text-ink group-hover:text-accent-soft transition-colors">{item.q}</span>
                <Plus
                  aria-hidden="true"
                  className={`w-5 h-5 shrink-0 text-mute transition-transform duration-200 ${isOpen ? 'rotate-45' : ''}`}
                />
              </button>
              <div
                id={`faq-panel-${i}`}
                role="region"
                hidden={!isOpen}
                className="pb-6 pr-10 text-[15px] text-mute leading-relaxed max-w-2xl"
              >
                {item.a}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
