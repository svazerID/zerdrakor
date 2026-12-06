'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Star, Bookmark, Play, Film, Check } from 'lucide-react';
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

// Kartu poster gaya OLED: permukaan gelap datar, angkat halus saat hover
// atau fokus keyboard, metadata ringkas di bawah poster.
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
          className="relative block aspect-[2/3] w-full rounded-lg overflow-hidden bg-elevated ring-1 ring-line transition-transform duration-200 ease-out group-hover:-translate-y-1 group-hover:ring-white/25 group-focus-within:-translate-y-1"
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

          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" aria-hidden="true" />

          {rank !== undefined && (
            <span className="absolute top-2 left-2 rounded-md bg-accent text-white text-xs font-bold px-2 py-0.5">
              #{rank}
            </span>
          )}

          <span
            className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-200"
            aria-hidden="true"
          >
            <span className="w-12 h-12 rounded-full bg-accent text-white flex items-center justify-center glow-accent">
              <Play className="w-5 h-5 fill-white ml-0.5" />
            </span>
          </span>

          <span className="absolute bottom-2 left-2 right-2 flex items-center justify-between gap-1 text-xs font-semibold">
            <span className="bg-black/75 text-white px-1.5 py-0.5 rounded-md inline-flex items-center gap-1">
              {isMovie ? <Film className="w-3 h-3" aria-hidden="true" /> : null}
              {isMovie ? 'Film' : `Ep ${item.latestEpisode}`}
            </span>
            {item.rating > 0 && (
              <span className="bg-black/75 text-white px-1.5 py-0.5 rounded-md inline-flex items-center gap-1">
                <Star className="w-3 h-3 fill-warn text-warn" aria-hidden="true" />
                {item.rating}
              </span>
            )}
          </span>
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
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors duration-200 ${
              inWatchlist ? 'bg-accent text-white' : 'bg-black/70 border border-white/25 text-white hover:bg-black/90'
            }`}
          >
            {inWatchlist ? <Check className="w-4 h-4 stroke-[2.5]" aria-hidden="true" /> : <Bookmark className="w-4 h-4" aria-hidden="true" />}
          </span>
        </button>
      </div>

      <div className="pt-2.5 flex-1 flex flex-col">
        <Link href={`/donghua/${item.slug}`} className="block" tabIndex={-1}>
          <h3 className="font-semibold text-sm text-ink group-hover:text-accent-soft transition-colors line-clamp-2 leading-snug">
            {item.title}
          </h3>
        </Link>

        <p className="flex items-center gap-1.5 text-xs text-mute mt-1 flex-wrap">
          {item.network && <span className="text-sub">{item.network}</span>}
          {item.network && <span aria-hidden="true">·</span>}
          <span className={item.status === 'ongoing' ? 'text-ok' : undefined}>
            {item.status === 'ongoing' ? 'Ongoing' : 'Tamat'}
          </span>
          {!row && item.releaseYear ? (
            <>
              <span aria-hidden="true">·</span>
              <span>{item.releaseYear}</span>
            </>
          ) : null}
        </p>

        {!row && item.cast && item.cast.length > 0 && (
          <p className="text-xs text-mute line-clamp-1 mt-1">{item.cast.slice(0, 2).join(', ')}</p>
        )}

        {showSynopsis && <p className="text-xs text-mute line-clamp-2 mt-1.5 leading-relaxed">{item.synopsis}</p>}

        {!row && item.genres.length > 0 && (
          <div className="flex items-center gap-1 mt-2 overflow-hidden text-xs text-mute">
            {item.genres.slice(0, 2).map((genre) => (
              <span key={genre} className="px-2 py-0.5 rounded-full bg-elevated whitespace-nowrap">
                {genre}
              </span>
            ))}
            {item.genres.length > 2 && <span className="text-faint">+{item.genres.length - 2}</span>}
          </div>
        )}
      </div>
    </div>
  );
}

export const DrakorCard = DonghuaCard;
