'use client';

import React, { useEffect, useState } from 'react';
import { fetchHome, type HomeData } from '@/lib/client/live';
import { HeroSpotlight } from '@/components/hero-spotlight';
import { DonghuaCard } from '@/components/donghua-card';
import { NetflixRow } from '@/components/netflix-row';
import { SchedulePreview } from '@/components/schedule-preview';
import { TopTenRow } from '@/components/top-ten-row';
import { ReasonsToJoin } from '@/components/reasons-to-join';
import { FaqAccordion } from '@/components/faq-accordion';
import { ClosingCta } from '@/components/closing-cta';
import { ContinueWatching } from '@/components/continue-watching';
import Link from 'next/link';
import { Compass } from 'lucide-react';

export default function HomePage() {
  const [data, setData] = useState<HomeData | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    fetchHome()
      .then((d) => alive && setData(d))
      .catch((e) => alive && setError(e?.message || 'Gagal memuat data live'));
    return () => {
      alive = false;
    };
  }, []);

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-24 text-center" role="alert">
        <h1 className="text-xl font-semibold text-ink mb-2">Data live belum bisa dimuat</h1>
        <p className="text-sm text-mute mb-6">{error}.</p>
        <button
          onClick={() => window.location.reload()}
          className="h-11 px-6 rounded-lg bg-accent hover:bg-accent-strong text-white font-semibold transition-colors"
        >
          Coba lagi
        </button>
      </div>
    );
  }
  if (!data) {
    // Skeleton menahan ruang hero + satu baris agar tidak ada layout shift.
    return (
      <div className="pb-10 space-y-8" aria-busy="true" aria-label="Memuat katalog">
        <div className="-mt-18 sm:-mt-24 min-h-[540px] sm:min-h-[580px] lg:min-h-[660px] bg-surface motion-safe:animate-pulse" />
        <div className="px-4 sm:px-6 space-y-3">
          <div className="h-6 w-56 rounded bg-elevated motion-safe:animate-pulse" />
          <div className="flex gap-3 overflow-hidden">
            {Array.from({ length: 7 }).map((_, i) => (
              <div key={i} className="shrink-0 w-[140px] sm:w-[160px] lg:w-[180px] aspect-[2/3] rounded-lg bg-elevated motion-safe:animate-pulse" />
            ))}
          </div>
        </div>
        <span className="sr-only">Memuat katalog live...</span>
      </div>
    );
  }

  const featured = data.featured;
  const editorPicks = data.editorPicks;
  const latestUpdates = data.latest;
  const movies = data.movies;
  const GENRES = data.genres;
  const SCHEDULE_LIST = data.schedule;

  return (
    <div className="pb-10 space-y-8 sm:space-y-10">
      {/* 1. Hero Spotlight full-bleed */}
      <HeroSpotlight featuredList={featured} />

      {/* 2. Continue Watching (if user has history) */}
      <ContinueWatching />

      {/* Top 10 ala Netflix: nomor besar di samping poster */}
      <TopTenRow fallback={featured} />

      {/* 3. Pilihan Editor & Rekomendasi Unggulan — baris carousel */}
      <NetflixRow
        title="Rekomendasi & Pilihan Editor"
        subtitle="Rating tinggi, chemistry memukau"
        seeAllHref="/katalog"
        seeAllLabel="Semua Katalog Drakor"
      >
        {editorPicks.map((item) => (
          <DonghuaCard key={item.id} donghua={item} showSynopsis={false} row />
        ))}
      </NetflixRow>

      {/* 4. Pembaruan Episode Terbaru — baris carousel */}
      <NetflixRow
        title="Pembaruan Episode Terbaru"
        subtitle="Sub Indo siap ditonton"
        seeAllHref="/katalog?sort=latest"
        seeAllLabel="Lihat Semua Rilis"
      >
        {latestUpdates.map((item) => (
          <DonghuaCard key={item.id} donghua={item} row />
        ))}
      </NetflixRow>

      {/* 5. Jadwal Tayang Drakor (peringkat kini tampil sebagai baris Top 10) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <SchedulePreview schedules={SCHEDULE_LIST} />
      </section>

      {/* 6. Telusuri Berdasarkan Genre */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6" aria-labelledby="genre-heading">
        <div className="flex items-end justify-between gap-3 mb-3">
          <h2 id="genre-heading" className="flex items-center gap-2 text-lg sm:text-xl font-semibold tracking-[-0.01em] text-ink">
            <Compass className="w-5 h-5 text-accent-soft" aria-hidden="true" />
            Telusuri Berdasarkan Genre
          </h2>
          <Link
            href="/katalog"
            className="inline-flex items-center min-h-11 text-sm font-medium text-accent-soft hover:text-white transition-colors shrink-0"
          >
            Semua Genre
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
          {GENRES.map((genre) => (
            <Link
              key={genre.id}
              href={`/katalog?genre=${genre.slug}`}
              className="p-4 rounded-xl panel-indigo hover:border-white/25 transition-colors duration-200 group"
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="font-semibold text-sm text-ink group-hover:text-accent-soft transition-colors">
                  {genre.name}
                </span>
                {genre.count !== undefined && <span className="text-xs tabular-nums text-mute">{genre.count}</span>}
              </div>
              <p className="text-xs text-mute line-clamp-2 leading-relaxed">{genre.description}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* 7. Film Layar Lebar Korea (K-Movie) — baris carousel */}
      {movies.length > 0 && (
        <NetflixRow
          title="Film Layar Lebar Korea (K-Movie)"
          subtitle="Blockbuster berdurasi penuh"
          seeAllHref="/katalog?type=movie"
          seeAllLabel="Semua Film Korea"
        >
          {movies.map((item) => (
            <DonghuaCard key={item.id} donghua={item} showSynopsis={true} row />
          ))}
        </NetflixRow>
      )}

      {/* Penutup ala landing page Netflix: alasan, FAQ, lalu CTA ulang */}
      <ReasonsToJoin />
      <FaqAccordion />
      <ClosingCta />
    </div>
  );
}
