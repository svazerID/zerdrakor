'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Bookmark, Check, Share2, Star } from 'lucide-react';
import { fetchDetail, type DetailData } from '@/lib/client/live';
import { VideoPlayer } from '@/components/player/video-player';
import { useWatchlist } from '@/context/watchlist-context';
import { EmptyState, btnGhost } from '@/components/page-kit';

export default function WatchEpisodePage() {
  const params = useParams();
  const slug = params?.slug as string;
  const episodeNumberStr = params?.episode as string;
  const currentEpisodeNumber = parseInt(episodeNumberStr, 10) || 1;

  const [drama, setDrama] = useState<DetailData | null>(null);
  const [notFound, setNotFound] = useState(false);
  const { isInWatchlist, toggleWatchlist } = useWatchlist();
  const currentRef = useRef<HTMLAnchorElement>(null);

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

  // Gulirkan daftar episode ke episode aktif (hanya di dalam daftar).
  useEffect(() => {
    const el = currentRef.current;
    const list = el?.closest('ol');
    if (el && list) list.scrollTop = el.offsetTop - list.clientHeight / 2;
  }, [drama, currentEpisodeNumber]);

  // Comments are local only (no comment backend yet): start empty, not seeded
  // with fake users, so a fresh episode honestly shows no comments yet.
  const [commentInput, setCommentInput] = useState('');
  const [comments, setComments] = useState<{ id: string; text: string }[]>([]);
  const [copiedShare, setCopiedShare] = useState(false);

  if (!drama && !notFound) {
    return (
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-6" aria-busy="true">
        <div className="aspect-video max-w-5xl mx-auto bg-elevated rounded-sm animate-pulse" />
        <span className="sr-only">Memuat episode…</span>
      </div>
    );
  }

  if (!drama) {
    return (
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6">
        <EmptyState
          title="Drama tidak ditemukan."
          body="Video tidak bisa diputar karena judul ini tidak ada di katalog."
          action={
            <Link href="/katalog" className={btnGhost}>
              Kembali ke katalog
            </Link>
          }
        />
      </div>
    );
  }

  // Find target episode; if the number does not exist, show the first
  // episode's player with an empty source list (honest error state) instead
  // of a sample video pretending to be the episode.
  const episodes = drama.episodes || [];
  const activeEpisode =
    episodes.find((e) => e.episodeNumber === currentEpisodeNumber) ||
    episodes[0] || {
      id: `${drama.id}-ep-${currentEpisodeNumber}`,
      drakorId: drama.id,
      title: `Episode ${currentEpisodeNumber}`,
      episodeNumber: currentEpisodeNumber,
      duration: '',
      releasedAt: '',
      videoSources: [],
    };

  const prevEpisode = episodes.find((e) => e.episodeNumber === currentEpisodeNumber - 1);
  const nextEpisode = episodes.find((e) => e.episodeNumber === currentEpisodeNumber + 1);
  const inWatchlist = isInWatchlist(drama.id);

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentInput.trim()) return;
    setComments([{ id: `c-${Date.now()}`, text: commentInput.trim() }, ...comments]);
    setCommentInput('');
  };

  const handleShare = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2500);
    }
  };

  return (
    <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-4 sm:py-6 pb-16">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-mute mb-4 min-w-0">
        <Link href={`/donghua/${drama.slug}`} className="hover:text-ink transition-colors truncate">
          {drama.title}
        </Link>
        <span className="text-faint" aria-hidden="true">/</span>
        <span className="text-ink shrink-0" aria-current="page">
          Episode {activeEpisode.episodeNumber}
        </span>
      </nav>

      <div className="mb-8">
        <VideoPlayer donghua={drama} episode={activeEpisode} prevEpisode={prevEpisode} nextEpisode={nextEpisode} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-x-12 gap-y-10 items-start">
        <div className="min-w-0 space-y-12">
          <div>
            <p className="text-sm text-sub flex flex-wrap gap-x-2 tabular-nums">
              {drama.network && <span>{drama.network}</span>}
              {drama.rating > 0 && (
                <>
                  <span className="text-faint" aria-hidden="true">/</span>
                  <span className="inline-flex items-center gap-1 text-warn">
                    <Star className="w-3.5 h-3.5 fill-warn" aria-hidden="true" />
                    {drama.rating}
                  </span>
                </>
              )}
              {activeEpisode.duration && (
                <>
                  <span className="text-faint" aria-hidden="true">/</span>
                  <span>{activeEpisode.duration}</span>
                </>
              )}
            </p>
            <h1 className="font-display text-3xl sm:text-5xl text-ink leading-[1] mt-2 [text-wrap:balance]">
              {drama.title}
              <span className="block text-mute italic text-2xl sm:text-3xl mt-1">Episode {activeEpisode.episodeNumber}</span>
            </h1>

            <div className="flex items-center gap-2 flex-wrap mt-5">
              <button
                onClick={() => toggleWatchlist(drama.id)}
                aria-pressed={inWatchlist}
                className={`${btnGhost} ${inWatchlist ? 'text-accent border-accent hover:border-accent' : ''}`}
              >
                {inWatchlist ? <Check className="w-4 h-4" aria-hidden="true" /> : <Bookmark className="w-4 h-4" aria-hidden="true" />}
                {inWatchlist ? 'Tersimpan' : 'Simpan'}
              </button>
              <button onClick={handleShare} className="h-11 px-3 inline-flex items-center gap-2 text-sm text-mute hover:text-ink transition-colors">
                <Share2 className="w-4 h-4" aria-hidden="true" />
                {copiedShare ? 'Tautan disalin' : 'Bagikan'}
              </button>
            </div>

            <p className="text-[15px] text-sub leading-relaxed mt-6 line-clamp-4 max-w-[65ch]">{drama.synopsis}</p>
            <Link href={`/donghua/${drama.slug}`} className="inline-flex items-center h-11 text-sm text-accent hover:text-accent-strong">
              Info lengkap dan semua episode
            </Link>
          </div>

          <section aria-labelledby="comment-heading">
            <div className="flex items-baseline justify-between gap-4 border-b border-line-strong pb-3 mb-4">
              <h2 id="comment-heading" className="font-display text-3xl text-ink">
                Catatan
              </h2>
              <span className="text-xs text-faint">Hanya tersimpan di sesi ini</span>
            </div>
            <form onSubmit={handleAddComment} className="flex items-end gap-3">
              <label className="sr-only" htmlFor="comment">
                Tulis catatan
              </label>
              <input
                id="comment"
                type="text"
                value={commentInput}
                onChange={(e) => setCommentInput(e.target.value)}
                placeholder="Tulis reaksimu untuk episode ini…"
                className="flex-1 bg-transparent border-0 border-b border-line-strong focus:border-ink py-3 text-[15px] text-ink placeholder:text-faint outline-none transition-colors"
              />
              <button
                type="submit"
                disabled={!commentInput.trim()}
                className="h-11 px-4 text-sm font-medium text-accent hover:text-accent-strong disabled:text-faint disabled:pointer-events-none"
              >
                Kirim
              </button>
            </form>
            {comments.length > 0 ? (
              <ul className="mt-4 divide-y divide-line">
                {comments.map((c) => (
                  <li key={c.id} className="py-3 text-[15px] text-sub leading-relaxed">
                    <span className="block text-xs text-mute mb-1">Kamu · baru saja</span>
                    {c.text}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-mute">Belum ada catatan untuk episode ini.</p>
            )}
          </section>
        </div>

        <aside aria-labelledby="eplist-heading" className="lg:sticky lg:top-24">
          <div className="flex items-baseline justify-between gap-4 border-b border-line-strong pb-3">
            <h2 id="eplist-heading" className="font-display text-3xl text-ink">
              Episode
            </h2>
            <span className="text-sm text-mute tabular-nums">{episodes.length}</span>
          </div>
          <ol className="max-h-[420px] lg:max-h-[60vh] overflow-y-auto relative">
            {episodes.map((ep) => {
              const isCurrent = ep.episodeNumber === activeEpisode.episodeNumber;
              return (
                <li key={ep.id} className="border-b border-line">
                  <Link
                    ref={isCurrent ? currentRef : undefined}
                    href={`/watch/${drama.slug}/${ep.episodeNumber}`}
                    aria-current={isCurrent ? 'page' : undefined}
                    className={`group flex items-center gap-3 py-2.5 pl-3 min-h-11 border-l-2 transition-colors ${
                      isCurrent ? 'border-accent bg-accent/5' : 'border-transparent hover:bg-white/[0.03]'
                    }`}
                  >
                    <span
                      className={`w-8 font-display text-xl tabular-nums ${isCurrent ? 'text-accent' : 'text-mute group-hover:text-ink'}`}
                    >
                      {String(ep.episodeNumber).padStart(2, '0')}
                    </span>
                    <span className={`min-w-0 flex-1 text-sm truncate ${isCurrent ? 'text-ink' : 'text-sub group-hover:text-ink'}`}>
                      {ep.title || `Episode ${ep.episodeNumber}`}
                    </span>
                    {ep.duration && <span className="text-xs text-faint tabular-nums pr-2">{ep.duration}</span>}
                  </Link>
                </li>
              );
            })}
          </ol>
        </aside>
      </div>
    </div>
  );
}
