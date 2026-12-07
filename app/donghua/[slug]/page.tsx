'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Play, Bookmark, Check, Star, Share2 } from 'lucide-react';
import { fetchDetail, type DetailData } from '@/lib/client/live';
import { useWatchlist } from '@/context/watchlist-context';
import { DonghuaCard } from '@/components/donghua-card';
import { EmptyState, btnPrimary, btnGhost, episodeLabel } from '@/components/page-kit';
import { formatViews } from '@/lib/utils';

export default function DrakorDetailPage() {
  const params = useParams();
  const slug = params?.slug as string;
  const [drama, setDrama] = useState<DetailData | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [showAllEpisodes, setShowAllEpisodes] = useState(false);

  useEffect(() => {
    let alive = true;
    setDrama(null);
    setNotFound(false);
    fetchDetail(slug)
      .then((d) => alive && setDrama(d))
      .catch(() => alive && setNotFound(true));
    return () => {
      alive = false;
    };
  }, [slug]);

  const { isInWatchlist, toggleWatchlist } = useWatchlist();
  const [copiedShare, setCopiedShare] = useState(false);

  if (!drama && !notFound) {
    return (
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 pt-24 sm:pt-32 pb-16" aria-busy="true">
        <div className="h-12 w-2/3 max-w-xl bg-elevated rounded-sm animate-pulse" />
        <div className="h-4 w-1/3 max-w-xs bg-elevated rounded-sm mt-4" />
        <div className="h-24 max-w-2xl bg-elevated/60 rounded-sm mt-8" />
        <span className="sr-only">Memuat detail drama…</span>
      </div>
    );
  }

  if (!drama) {
    return (
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6">
        <EmptyState
          title="Drama tidak ditemukan."
          body="Judul ini tidak ada di katalog atau tautannya sudah berubah."
          action={
            <Link href="/katalog" className={btnGhost}>
              Kembali ke katalog
            </Link>
          }
        />
      </div>
    );
  }

  const inWatchlist = isInWatchlist(drama.id);
  const relatedList = drama.related || [];
  const episodes = drama.episodes || [];
  const visibleEpisodes = showAllEpisodes ? episodes : episodes.slice(0, 24);
  const startEp = drama.latestEpisode || 1;

  const handleShare = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2500);
    }
  };

  // Judul alternatif sering sama persis dengan judul utama; jangan diulang.
  const altTitle = [drama.hangulTitle, drama.romanizedTitle]
    .filter((t, i, arr) => t && t.toLowerCase() !== drama.title.toLowerCase() && arr.indexOf(t) === i)
    .join(' · ');

  const actions = (
    <>
      <Link href={`/watch/${drama.slug}/${startEp}`} className={`${btnPrimary} h-12 px-6`}>
        <Play className="w-4 h-4 fill-current" aria-hidden="true" />
        {drama.type === 'movie' ? 'Tonton film' : `Tonton Ep ${startEp}`}
      </Link>
      <button
        onClick={() => toggleWatchlist(drama.id)}
        aria-pressed={inWatchlist}
        className={`${btnGhost} h-12 ${inWatchlist ? 'text-accent border-accent hover:border-accent' : ''}`}
      >
        {inWatchlist ? <Check className="w-4 h-4" aria-hidden="true" /> : <Bookmark className="w-4 h-4" aria-hidden="true" />}
        {inWatchlist ? 'Tersimpan' : 'Simpan'}
      </button>
      <button onClick={handleShare} className="h-12 px-3 inline-flex items-center gap-2 text-sm text-mute hover:text-ink transition-colors">
        <Share2 className="w-4 h-4" aria-hidden="true" />
        {copiedShare ? 'Tautan disalin' : 'Bagikan'}
      </button>
    </>
  );

  const facts: Array<[string, React.ReactNode]> = [
    ['Jaringan', drama.network],
    ['Status', drama.status === 'ongoing' ? <span className="text-accent">Sedang tayang</span> : 'Tamat'],
    ['Tahun', drama.releaseYear],
    ['Episode', drama.type === 'movie' ? 'Film' : drama.totalEpisodes || episodes.length || null],
    ['Sutradara', drama.director],
    ['Jadwal', drama.broadcastSchedule],
    ['Subtitle', drama.subtitleLanguages?.join(', ')],
    ['Ditonton', drama.views ? formatViews(drama.views) : null],
  ];

  return (
    <div className="w-full">
      {/* Backdrop: gambar asli, bukan blur, melebur ke kanvas */}
      <div className="relative w-full h-[260px] sm:h-[420px] overflow-hidden bg-canvas" aria-hidden="true">
        <img src={drama.bannerUrl || drama.posterUrl} alt="" className="w-full h-full object-cover object-top opacity-60" referrerPolicy="no-referrer" />
        <div className="absolute inset-0 nf-hero-fade" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 -mt-36 sm:-mt-56 relative z-10 pb-16">
        <div className="grid grid-cols-[96px_1fr] sm:grid-cols-[200px_1fr] lg:grid-cols-[240px_1fr] gap-x-5 sm:gap-x-10 gap-y-8">
          <div className="aspect-[2/3] rounded-sm overflow-hidden bg-elevated ring-1 ring-line-strong self-start">
            <img src={drama.posterUrl} alt={`Poster ${drama.title}`} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
          </div>

          <div className="min-w-0 self-end">
            <p className="text-sm text-sub flex flex-wrap gap-x-2 tabular-nums">
              <span>{drama.type === 'movie' ? 'Film' : 'Serial'}</span>
              {drama.network && (
                <>
                  <span className="text-faint" aria-hidden="true">/</span>
                  <span>{drama.network}</span>
                </>
              )}
              {drama.releaseYear ? (
                <>
                  <span className="text-faint" aria-hidden="true">/</span>
                  <span>{drama.releaseYear}</span>
                </>
              ) : null}
              {drama.rating > 0 && (
                <>
                  <span className="text-faint" aria-hidden="true">/</span>
                  <span className="inline-flex items-center gap-1 text-warn">
                    <Star className="w-3.5 h-3.5 fill-warn" aria-hidden="true" />
                    {drama.rating}
                  </span>
                </>
              )}
            </p>
            <h1 className="font-display text-3xl sm:text-6xl lg:text-7xl text-ink leading-[0.95] mt-2 [text-wrap:balance]">{drama.title}</h1>
            {altTitle && <p className="font-display italic text-lg sm:text-2xl text-mute mt-2">{altTitle}</p>}
            <div className="hidden sm:flex items-center gap-2.5 flex-wrap mt-8">{actions}</div>
          </div>

          <div className="col-span-2 sm:col-span-1 sm:col-start-2 space-y-12 min-w-0">
            <div className="flex sm:hidden items-center gap-2.5 flex-wrap -mt-2">{actions}</div>

            <div className="grid grid-cols-1 lg:grid-cols-[1fr_260px] gap-x-12 gap-y-10">
              <div>
                <p className="text-[17px] text-sub leading-[1.7] whitespace-pre-line max-w-[65ch]">{drama.synopsis}</p>
                {drama.cast?.length ? (
                  <p className="text-sm text-mute mt-5">
                    Pemeran <span className="text-sub">{drama.cast.join(', ')}</span>
                  </p>
                ) : null}
                {drama.genres?.length ? (
                  <p className="text-sm mt-2 flex flex-wrap gap-x-3">
                    {drama.genres.map((genre) => (
                      <Link key={genre} href={`/katalog?genre=${genre.toLowerCase()}`} className="text-mute hover:text-accent underline underline-offset-4 decoration-line-strong">
                        {genre}
                      </Link>
                    ))}
                  </p>
                ) : null}
              </div>

              <dl className="text-sm border-t border-line-strong">
                {facts
                  .filter(([, v]) => v !== null && v !== undefined && v !== '')
                  .map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-4 py-2.5 border-b border-line">
                      <dt className="text-mute">{k}</dt>
                      <dd className="text-ink text-right">{v}</dd>
                    </div>
                  ))}
              </dl>
            </div>

            <section aria-labelledby="ep-heading">
              <div className="flex items-baseline justify-between gap-4 border-b border-line-strong pb-3 mb-1">
                <h2 id="ep-heading" className="font-display text-3xl text-ink">
                  Episode
                </h2>
                <span className="text-sm text-mute tabular-nums">{episodes.length} tersedia</span>
              </div>

              {episodes.length > 0 ? (
                <>
                  <ol className="grid grid-cols-1 sm:grid-cols-2 gap-x-8">
                    {visibleEpisodes.map((ep) => (
                      <li key={ep.id} className="border-b border-line">
                        <Link href={`/watch/${drama.slug}/${ep.episodeNumber}`} className="group flex items-center gap-4 py-3 min-h-11">
                          <span className="w-9 font-display text-2xl text-mute group-hover:text-accent tabular-nums transition-colors">
                            {String(ep.episodeNumber).padStart(2, '0')}
                          </span>
                          <span className="min-w-0 flex-1 text-sm text-sub group-hover:text-ink truncate transition-colors">
                            {episodeLabel(drama.title, ep)}
                          </span>
                          {ep.duration && <span className="text-xs text-faint tabular-nums shrink-0">{ep.duration}</span>}
                          <Play className="w-3.5 h-3.5 text-accent opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity shrink-0" aria-hidden="true" />
                        </Link>
                      </li>
                    ))}
                  </ol>
                  {episodes.length > visibleEpisodes.length && (
                    <button onClick={() => setShowAllEpisodes(true)} className={`${btnGhost} mt-6`}>
                      Tampilkan semua {episodes.length} episode
                    </button>
                  )}
                </>
              ) : (
                <p className="py-8 text-sm text-mute">Episode belum tersedia untuk judul ini.</p>
              )}
            </section>

            {relatedList.length > 0 && (
              <section aria-labelledby="rel-heading">
                <h2 id="rel-heading" className="font-display text-3xl text-ink border-b border-line-strong pb-3 mb-5">
                  Mirip dengan ini
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-8">
                  {relatedList.map((rel) => (
                    <DonghuaCard key={rel.id} donghua={rel} />
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
