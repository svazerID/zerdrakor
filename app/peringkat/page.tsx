'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Star, Play } from 'lucide-react';
import { RankingEntry, RankingPeriod } from '@/types/donghua';
import { fetchRankings } from '@/lib/client/live';
import { formatViews } from '@/lib/utils';
import { PageHeader, TextTabs, EmptyState } from '@/components/page-kit';

const PERIOD_OPTIONS = [
  { value: 'daily', label: 'Terbaru' },
  { value: 'weekly', label: 'Mingguan' },
  { value: 'monthly', label: 'Rating' },
  { value: 'all_time', label: 'Sepanjang masa' },
] as const;

// Honest labels: the upstream source has no daily/weekly/monthly split, so
// each tab is a different live sort of the same recent catalogue, not a
// separate official chart.
const periodDescriptions: Record<RankingPeriod, string> = {
  daily: 'Diurutkan dari pembaruan terbaru di katalog.',
  weekly: 'Diurutkan dari tayangan episode terbaru di katalog.',
  monthly: 'Diurutkan dari rating tertinggi di katalog.',
  all_time: 'Diurutkan dari gabungan tayangan dan rating di katalog.',
};

export default function RankingPage() {
  const [period, setPeriod] = useState<RankingPeriod>('weekly');
  const [rankings, setRankings] = useState<RankingEntry[]>([]);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let alive = true;
    fetchRankings(period)
      .then((d) => alive && setRankings(d.items))
      .catch((e) => alive && setLoadError(e?.message || 'Gagal memuat peringkat'));
    return () => {
      alive = false;
    };
  }, [period]);

  const topThree = rankings.slice(0, 3);
  const rest = rankings.slice(3);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
      <PageHeader title="Peringkat" description={periodDescriptions[period]} />

      <TextTabs label="Urutan peringkat" options={PERIOD_OPTIONS} value={period} onChange={setPeriod} className="mb-8 border-b border-line" />

      {loadError && rankings.length === 0 ? (
        <EmptyState title="Peringkat gagal dimuat." body={loadError} />
      ) : rankings.length === 0 ? (
        <p className="py-16 text-sm text-mute">Memuat peringkat…</p>
      ) : (
        <>
          {/* Tiga teratas: poster besar dengan angka serif */}
          <ol className="grid grid-cols-1 sm:grid-cols-3 gap-x-6 gap-y-10 mb-14">
            {topThree.map((item) => {
              const drama = item.drakor || item.donghua;
              if (!drama) return null;
              return (
                <li key={item.id} className="group">
                  <Link href={`/donghua/${drama.slug}`} className="flex items-end gap-1">
                    <span className="nf-rank-number font-display text-[120px] sm:text-[150px] leading-[0.75] -mr-3 sm:-mr-4 relative z-10 select-none" aria-hidden="true">
                      {item.rank}
                    </span>
                    <span className="block w-[58%] aspect-[2/3] rounded-sm overflow-hidden bg-elevated ring-1 ring-line transition-transform duration-200 group-hover:-translate-y-1">
                      <img src={drama.posterUrl} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    </span>
                  </Link>
                  <div className="mt-4">
                    <Link href={`/donghua/${drama.slug}`} className="font-display text-2xl text-ink group-hover:text-accent transition-colors leading-tight line-clamp-2">
                      <span className="sr-only">Peringkat {item.rank}: </span>
                      {drama.title}
                    </Link>
                    <p className="text-xs text-mute mt-1.5 flex flex-wrap gap-x-1.5 tabular-nums">
                      <span className="inline-flex items-center gap-0.5 text-warn">
                        <Star className="w-3 h-3 fill-warn" aria-hidden="true" />
                        {item.score}
                      </span>
                      <span className="text-faint" aria-hidden="true">/</span>
                      <span>{formatViews(item.viewCount)} tayangan</span>
                      {drama.network && (
                        <>
                          <span className="text-faint" aria-hidden="true">/</span>
                          <span>{drama.network}</span>
                        </>
                      )}
                    </p>
                    <Link
                      href={`/watch/${drama.slug}/${drama.latestEpisode || 1}`}
                      className="mt-3 inline-flex items-center gap-1.5 h-11 text-sm text-accent hover:text-accent-strong"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                      {drama.type === 'movie' ? 'Tonton film' : `Tonton Ep ${drama.latestEpisode || 1}`}
                    </Link>
                  </div>
                </li>
              );
            })}
          </ol>

          {rest.length > 0 && (
            <ol className="border-t border-line-strong divide-y divide-line" start={4}>
              {rest.map((item) => {
                const drama = item.drakor || item.donghua;
                if (!drama) return null;
                return (
                  <li key={item.id}>
                    <Link href={`/donghua/${drama.slug}`} className="group flex items-center gap-4 sm:gap-6 py-3">
                      <span className="w-10 sm:w-14 shrink-0 text-right font-display text-3xl sm:text-4xl text-mute group-hover:text-ink tabular-nums transition-colors">
                        {item.rank}
                      </span>
                      <span className="w-10 sm:w-12 aspect-[2/3] rounded-sm overflow-hidden bg-elevated ring-1 ring-line shrink-0">
                        <img src={drama.posterUrl} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" loading="lazy" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[15px] font-medium text-ink group-hover:text-accent transition-colors truncate">{drama.title}</span>
                        <span className="text-xs text-mute flex flex-wrap gap-x-1.5 mt-0.5 tabular-nums">
                          <span>{drama.type === 'movie' ? 'Film' : `Ep ${drama.latestEpisode}`}</span>
                          {drama.network && (
                            <>
                              <span className="text-faint" aria-hidden="true">/</span>
                              <span>{drama.network}</span>
                            </>
                          )}
                          {drama.cast?.length ? (
                            <span className="hidden sm:inline">
                              <span className="text-faint mr-1.5" aria-hidden="true">/</span>
                              {drama.cast.slice(0, 2).join(', ')}
                            </span>
                          ) : null}
                        </span>
                      </span>
                      <span className="shrink-0 text-right tabular-nums">
                        <span className="flex items-center justify-end gap-1 text-sm text-warn">
                          <Star className="w-3.5 h-3.5 fill-warn" aria-hidden="true" />
                          {item.score}
                        </span>
                        <span className="hidden sm:block text-xs text-mute mt-0.5">{formatViews(item.viewCount)} tayangan</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          )}
        </>
      )}
    </div>
  );
}
