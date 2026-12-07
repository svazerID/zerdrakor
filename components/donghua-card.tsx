'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Star, Bookmark, Film, Check } from 'lucide-react';
import { Drakor } from '@/types/donghua';
import { useWatchlist } from '@/context/watchlist-context';

interface DrakorCardProps {
  donghua: Drakor; // kept prop name for backwards compatibility
  drakor?: Drakor;
  showSynopsis?: boolean;
  rank?: number;
  /** Mode baris carousel: lebar tetap + snap; default: isi grid */
  row?: boolean;
}

// Kartu poster: poster bersih tanpa badge, metadata satu baris di bawahnya.
export function DonghuaCard({ donghua, drakor, showSynopsis = false, rank, row = false }: DrakorCardProps) {
  const item = drakor || donghua;
  const { isInWatchlist, toggleWatchlist } = useWatchlist();
  const inWatchlist = isInWatchlist(item.id);
  const [imageError, setImageError] = useState(false);

  const handleWatchlistClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWatchlist(item.id);
  };

  const isMovie = item.type === 'movie';
  const credits = [item.network, ...(item.cast || []).slice(0, 2)].filter(Boolean).join(', ');

  return (
    <div
      className={
        row
          ? 'group relative flex flex-col shrink-0 snap-start w-[140px] sm:w-[160px] lg:w-[180px]'
          : 'group relative flex flex-col'
      }
    >
      <div className="relative">
        <Link
          href={`/donghua/${item.slug}`}
          aria-label={item.title}
          className="relative block aspect-[2/3] w-full rounded-sm overflow-hidden bg-elevated ring-1 ring-line transition-transform duration-200 ease-out group-hover:-translate-y-1 group-hover:ring-line-strong group-focus-within:-translate-y-1"
        >
          {!imageError ? (
            <img
              src={item.posterUrl}
              alt=""
              loading="lazy"
              decoding="async"
              onError={() => setImageError(true)}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center">
              <Film className="w-8 h-8 text-mute mb-2" aria-hidden="true" />
              <span className="text-xs font-semibold text-sub line-clamp-3">{item.title}</span>
            </div>
          )}

          {rank !== undefined && (
            <span className="absolute top-0 left-0 bg-canvas text-ink font-display text-xl leading-none tabular-nums px-2 pt-1.5 pb-1">
              {rank}
            </span>
          )}
        </Link>

        {/* Tombol di luar <Link> agar tidak bersarang di elemen interaktif. */}
        <button
          onClick={handleWatchlistClick}
          aria-pressed={inWatchlist}
          aria-label={inWatchlist ? `Hapus ${item.title} dari Watchlist` : `Simpan ${item.title} ke Watchlist`}
          title={inWatchlist ? 'Tersimpan di Watchlist' : 'Simpan ke Watchlist'}
          className="absolute top-0 right-0 w-11 h-11 flex items-center justify-center"
        >
          <span
            className={`w-8 h-8 rounded-sm flex items-center justify-center transition-[opacity,background-color] duration-200 ${
              inWatchlist
                ? 'bg-accent text-on-accent'
                : 'bg-canvas/80 text-ink hover:bg-canvas sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100'
            }`}
          >
            {inWatchlist ? <Check className="w-4 h-4 stroke-[2.5]" aria-hidden="true" /> : <Bookmark className="w-4 h-4" aria-hidden="true" />}
          </span>
        </button>
      </div>

      <div className="pt-2.5 flex-1 flex flex-col">
        <Link href={`/donghua/${item.slug}`} className="block" tabIndex={-1}>
          <h3 className="font-semibold text-sm text-ink group-hover:text-accent transition-colors line-clamp-2 leading-snug">
            {item.title}
          </h3>
        </Link>

        <p className="flex items-center gap-x-1.5 gap-y-0.5 text-xs text-mute mt-1 flex-wrap tabular-nums">
          <span>{isMovie ? 'Film' : `Ep ${item.latestEpisode}`}</span>
          {item.rating > 0 && (
            <>
              <span className="text-faint" aria-hidden="true">/</span>
              <span className="inline-flex items-center gap-0.5 text-warn">
                <Star className="w-3 h-3 fill-warn" aria-hidden="true" />
                {item.rating}
              </span>
            </>
          )}
          {item.status === 'ongoing' && (
            <>
              <span className="text-faint" aria-hidden="true">/</span>
              <span className="text-accent">Tayang</span>
            </>
          )}
          {!row && item.releaseYear ? (
            <>
              <span className="text-faint" aria-hidden="true">/</span>
              <span>{item.releaseYear}</span>
            </>
          ) : null}
        </p>

        {!row && credits && <p className="text-xs text-faint line-clamp-1 mt-1">{credits}</p>}

        {showSynopsis && <p className="text-xs text-mute line-clamp-2 mt-2 leading-relaxed">{item.synopsis}</p>}
      </div>
    </div>
  );
}

export const DrakorCard = DonghuaCard;
