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
    <section className="max-w-4xl mx-auto px-3 sm:px-6">
      <h2 className="text-lg sm:text-xl font-bold tracking-tight text-ink mb-3">
        Pertanyaan Umum
      </h2>
      <div className="space-y-2">
        {FAQS.map((item, i) => {
          const isOpen = open === i;
          return (
            <div key={item.q}>
              <button
                onClick={() => setOpen(isOpen ? null : i)}
                aria-expanded={isOpen}
                aria-controls={`faq-panel-${i}`}
                className="w-full flex items-center justify-between gap-4 text-left px-5 sm:px-6 py-5 bg-alt hover:bg-[#414141] transition-colors cursor-pointer"
              >
                <span className="text-base sm:text-xl font-medium text-white">{item.q}</span>
                <Plus
                  className={`w-6 h-6 sm:w-8 sm:h-8 shrink-0 text-white stroke-[1.5] transition-transform duration-300 ${
                    isOpen ? 'rotate-45' : ''
                  }`}
                />
              </button>
              <div
                id={`faq-panel-${i}`}
                role="region"
                hidden={!isOpen}
                className="mt-px px-5 sm:px-6 py-5 bg-alt text-sm sm:text-lg text-white/90 leading-relaxed"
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
