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
    <section className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
      <p className="text-base sm:text-lg text-sub">
        Siap nonton? Ketik judul drakor atau nama aktor favoritmu.
      </p>
      <form onSubmit={submit} className="mt-4 flex flex-col sm:flex-row gap-2 sm:gap-3">
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Judul drakor atau aktor"
          aria-label="Cari judul drakor atau aktor"
          className="w-full sm:flex-1 min-w-0 h-12 sm:h-14 px-4 rounded-md bg-black/50 border border-white/35 text-white placeholder:text-white/60 focus:outline-none focus:ring-2 focus:ring-white"
        />
        <button
          type="submit"
          className="h-12 sm:h-14 px-6 sm:px-7 rounded-md bg-accent hover:bg-accent-strong glow-accent text-white text-lg sm:text-2xl font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer"
        >
          Mulai Nonton
          <ChevronRight className="w-5 h-5 sm:w-7 sm:h-7" />
        </button>
      </form>
    </section>
  );
}
