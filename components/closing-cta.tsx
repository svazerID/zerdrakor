'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronRight } from 'lucide-react';

// CTA penutup ala Netflix ("Ready to watch? Enter your email"). Situs ini
// tanpa akun, jadi isian email diganti pencarian judul ke katalog.
export function ClosingCta() {
  const router = useRouter();
  const [q, setQ] = useState('');

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const term = q.trim();
    router.push(term ? `/katalog?q=${encodeURIComponent(term)}` : '/katalog');
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6" aria-labelledby="cta-heading">
      <div className="border-t border-line-strong pt-10 sm:pt-14 grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-12 items-end">
        <h2 id="cta-heading" className="text-4xl sm:text-5xl lg:text-6xl text-ink leading-[1.02] [text-wrap:balance]">
          Mau nonton apa <span className="italic text-accent">malam ini?</span>
        </h2>
        <form onSubmit={submit} className="w-full">
          <label htmlFor="cta-search" className="block text-sm text-mute mb-2">
            Cari judul drakor atau nama aktor
          </label>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              id="cta-search"
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="mis. Queen of Tears, Kim Soo-hyun"
              className="w-full sm:flex-1 min-w-0 h-12 px-4 rounded-md bg-surface border border-line-strong text-ink placeholder:text-faint"
            />
            <button
              type="submit"
              className="h-12 px-5 rounded-md bg-accent hover:bg-accent-strong text-on-accent text-[15px] font-semibold flex items-center justify-center gap-1 transition-colors"
            >
              Cari
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
