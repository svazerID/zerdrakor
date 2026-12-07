'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Maximize2, Minimize2, ExternalLink } from 'lucide-react';
import { Donghua, Episode, VideoSource } from '@/types/donghua';
import { useWatchlist } from '@/context/watchlist-context';

interface VideoPlayerProps {
  donghua: Donghua;
  episode: Episode;
  prevEpisode?: Episode;
  nextEpisode?: Episode;
}

function VideoPlayerCore({ donghua, episode, prevEpisode, nextEpisode }: VideoPlayerProps) {
  const { saveProgress } = useWatchlist();
  const videoRef = useRef<HTMLVideoElement>(null);

  // Active server source initialized directly from episode
  const [selectedSource, setSelectedSource] = useState<VideoSource>(
    episode.videoSources && episode.videoSources.length > 0
      ? episode.videoSources[0]
      : {
          id: 'default',
          name: 'Server Utama 720p HD',
          quality: '720p',
          url: '',
          type: 'mp4',
          serverName: 'Default CDN',
        }
  );

  // Mode lebar: player memakai seluruh lebar kontainer, bukan max-w-5xl.
  const [isTheater, setIsTheater] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      const time = videoRef.current.currentTime;
      const dur = videoRef.current.duration;
      if (time > 5 && dur > 0 && Math.floor(time) % 15 === 0) {
        saveProgress({
          drakorId: donghua.id,
          donghuaId: donghua.id,
          episodeNumber: episode.episodeNumber,
          positionSeconds: Math.floor(time),
          durationSeconds: Math.floor(dur),
          drakorTitle: donghua.title,
          episodeTitle: episode.title,
          posterUrl: donghua.posterUrl,
        });
      }
    }
  };

  const handleRetryVideo = () => {
    setHasError(false);
    setIsLoading(true);
    if (videoRef.current) {
      videoRef.current.load();
      videoRef.current.play().catch(() => {});
    }
  };

  const pickSource = (source: VideoSource) => {
    setSelectedSource(source);
    setHasError(false);
    setIsLoading(true);
  };

  const isErrorState = hasError || !selectedSource.url;
  const streamUrl = `/api/stream?url=${encodeURIComponent(selectedSource.url)}`;
  const alternative = episode.videoSources.find((s) => s.id !== selectedSource.id);
  const navLink = 'inline-flex items-center gap-1 h-11 px-2 text-sm text-sub hover:text-ink transition-colors';
  const navDisabled = 'inline-flex items-center gap-1 h-11 px-2 text-sm text-faint';

  return (
    <div className={`w-full transition-[max-width] duration-300 ${isTheater ? 'max-w-none' : 'max-w-5xl mx-auto'}`}>
      <div id="player-container" className="relative aspect-video w-full flex items-center justify-center bg-black rounded-sm overflow-hidden ring-1 ring-line">
        {!isErrorState ? (
          <video
            ref={videoRef}
            // Lewat proxy origin sendiri, bukan URL http upstream langsung:
            // halaman https memblokir video http (mixed content) — lihat
            // app/api/stream/route.ts untuk penjelasan lengkapnya.
            src={streamUrl}
            onTimeUpdate={handleTimeUpdate}
            onLoadedMetadata={() => setIsLoading(false)}
            onWaiting={() => setIsLoading(true)}
            onPlaying={() => setIsLoading(false)}
            onError={() => {
              setHasError(true);
              setErrorMessage('Sumber video di server ini tidak dapat diakses.');
              setIsLoading(false);
            }}
            className="w-full h-full border-0"
            controls
            playsInline
          />
        ) : (
          <div className="p-6 max-w-md text-center sm:text-left sm:mr-auto sm:ml-10">
            <p className="font-display text-3xl text-ink">Video tidak bisa diputar.</p>
            <p className="text-sm text-mute mt-2 leading-relaxed">
              {errorMessage || 'Episode ini belum punya sumber video yang bisa diputar.'}
              {alternative ? ' Coba server lain di bawah.' : ''}
            </p>
            <div className="flex items-center gap-2 flex-wrap justify-center sm:justify-start mt-5">
              {selectedSource.url && (
                <button
                  onClick={handleRetryVideo}
                  className="h-11 px-4 rounded-md bg-accent hover:bg-accent-strong text-on-accent text-sm font-semibold transition-colors"
                >
                  Coba lagi
                </button>
              )}
              {alternative && (
                <button
                  onClick={() => pickSource(alternative)}
                  className="h-11 px-4 rounded-md border border-line-strong hover:border-ink/60 text-ink text-sm transition-colors"
                >
                  Ganti server
                </button>
              )}
            </div>
          </div>
        )}

        {isLoading && !isErrorState && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/40 pointer-events-none" role="status">
            <span className="w-8 h-8 rounded-full border-2 border-ink/80 border-t-transparent animate-spin" aria-hidden="true" />
            <span className="sr-only">Memuat video…</span>
          </div>
        )}
      </div>

      {/* Kontrol: satu baris tipis di bawah video */}
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-line py-1">
        <div className="flex items-center gap-1">
          {prevEpisode ? (
            <Link href={`/watch/${donghua.slug}/${prevEpisode.episodeNumber}`} className={navLink}>
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              Ep {prevEpisode.episodeNumber}
            </Link>
          ) : (
            <span className={navDisabled} aria-disabled="true">
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              Awal
            </span>
          )}
          {nextEpisode ? (
            <Link href={`/watch/${donghua.slug}/${nextEpisode.episodeNumber}`} className={`${navLink} text-accent hover:text-accent-strong`}>
              Ep {nextEpisode.episodeNumber}
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          ) : (
            <span className={navDisabled} aria-disabled="true">
              Akhir
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </span>
          )}
        </div>

        <div className="flex items-center gap-x-4 flex-wrap">
          {episode.videoSources.length > 0 && (
            <div role="radiogroup" aria-label="Server video" className="flex items-center gap-x-3 text-sm">
              <span className="text-mute">Server</span>
              {episode.videoSources.map((source) => {
                const active = selectedSource.id === source.id;
                return (
                  <button
                    key={source.id}
                    role="radio"
                    aria-checked={active}
                    onClick={() => pickSource(source)}
                    className={`relative h-11 tabular-nums transition-colors ${active ? 'text-ink' : 'text-mute hover:text-ink'}`}
                  >
                    {source.quality}
                    {source.name.split(' ')[1] && source.name.split(' ')[1] !== source.quality ? ` ${source.name.split(' ')[1]}` : ''}
                    <span aria-hidden="true" className={`absolute left-0 right-0 bottom-2 h-px ${active ? 'bg-accent' : 'bg-transparent'}`} />
                  </button>
                );
              })}
            </div>
          )}
          {selectedSource.url && (
            <a
              href={streamUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="h-11 inline-flex items-center gap-1 text-sm text-mute hover:text-ink"
              title="Buka video di tab baru"
            >
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Tab baru</span>
            </a>
          )}
          <button
            onClick={() => setIsTheater(!isTheater)}
            aria-pressed={isTheater}
            className="hidden lg:inline-flex h-11 items-center gap-1 text-sm text-mute hover:text-ink"
          >
            {isTheater ? <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" /> : <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />}
            {isTheater ? 'Standar' : 'Lebar'}
          </button>
        </div>
      </div>
    </div>
  );
}

export function VideoPlayer(props: VideoPlayerProps) {
  return <VideoPlayerCore key={props.episode.id} {...props} />;
}
