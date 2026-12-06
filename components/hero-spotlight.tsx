'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Play, Info, Bookmark, Check, ChevronLeft, ChevronRight, Pause, Star } from 'lucide-react';
import { Drakor } from '@/types/donghua';
import { useWatchlist } from '@/context/watchlist-context';

interface HeroSpotlightProps {
  featuredList: Drakor[];
}

const SLIDE_MS = 8000;

// Hero-Centric (ui-ux-pro-max): full-bleed, satu CTA utama warna aksen,
// navbar transparan menimpanya. Rotasi otomatis wajib bisa dijeda dan
// berhenti saat hover/fokus atau prefers-reduced-motion.
export function HeroSpotlight({ featuredList }: HeroSpotlightProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [interacting, setInteracting] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const { isInWatchlist, toggleWatchlist } = useWatchlist();

  const touchStartXRef = useRef<number>(0);
  const touchStartYRef = useRef<number>(0);
  const mouseStartXRef = useRef<number | null>(null);
  const isDraggingRef = useRef<boolean>(false);

  const count = featuredList.length;

  const nextSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % count);
  }, [count]);

  const prevSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + count) % count);
  }, [count]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const autoplay = count > 1 && !userPaused && !interacting && !reducedMotion;

  useEffect(() => {
    if (!autoplay) return;
    const id = setInterval(nextSlide, SLIDE_MS);
    return () => clearInterval(id);
  }, [autoplay, nextSlide]);

  if (!featuredList || count === 0) return null;

  const current = featuredList[currentIndex];
  const coverImage = current.posterUrl || current.bannerUrl;
  const inWatchlist = isInWatchlist(current.id);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
    touchStartYRef.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const deltaX = e.changedTouches[0].clientX - touchStartXRef.current;
    const deltaY = e.changedTouches[0].clientY - touchStartYRef.current;
    if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 40) {
      if (deltaX < 0) nextSlide();
      else prevSlide();
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    if (target.closest('button') || target.closest('a') || target.closest('input')) return;
    mouseStartXRef.current = e.clientX;
    isDraggingRef.current = true;
  };

  const handleMouseUp = (e: React.MouseEvent) => {
    if (!isDraggingRef.current || mouseStartXRef.current === null) return;
    const deltaX = e.clientX - mouseStartXRef.current;
    if (Math.abs(deltaX) > 50) {
      if (deltaX < 0) nextSlide();
      else prevSlide();
    }
    isDraggingRef.current = false;
    mouseStartXRef.current = null;
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Drakor unggulan"
      className="relative w-full select-none touch-pan-y -mt-18 sm:-mt-24"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onMouseEnter={() => setInteracting(true)}
      onMouseLeave={() => setInteracting(false)}
      onFocus={() => setInteracting(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setInteracting(false);
      }}
    >
      <div className="absolute inset-0 pointer-events-none overflow-hidden bg-surface">
        <img
          key={current.id}
          src={coverImage}
          alt=""
          aria-hidden="true"
          className="w-full h-full object-cover object-top motion-safe:animate-[heroIn_600ms_ease-out]"
          referrerPolicy="no-referrer"
          draggable={false}
          fetchPriority="high"
        />
        <div className="absolute inset-0 nf-hero-fade" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 flex flex-col justify-end min-h-[540px] sm:min-h-[580px] lg:min-h-[660px] pt-18 sm:pt-24">
        <div
          className="max-w-2xl pb-20 sm:pb-20"
          aria-live={autoplay ? 'off' : 'polite'}
          aria-atomic="true"
        >
          <div className="flex items-center gap-2 mb-4 flex-wrap text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5 uppercase tracking-[0.12em] text-accent-soft">
              <span className="w-1.5 h-1.5 rounded-full bg-accent" aria-hidden="true" />
              Unggulan #{currentIndex + 1}
            </span>
            <span className="rounded-full px-2.5 py-1 bg-white/10 text-ink border border-white/15 backdrop-blur-sm">
              {current.network || current.genres[0] || 'Drakor'}
            </span>
            {current.rating > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 bg-white/10 text-ink border border-white/15 backdrop-blur-sm">
                <Star className="w-3 h-3 fill-warn text-warn" aria-hidden="true" />
                {current.rating}
              </span>
            )}
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white tracking-[-0.03em] leading-[1.05] line-clamp-2 drop-shadow-[0_3px_12px_rgba(0,0,0,0.85)]">
            {current.title}
          </h1>

          {(current.hangulTitle || current.romanizedTitle) && (
            <p className="text-sm text-sub/80 font-medium mt-2">
              {current.hangulTitle} {current.romanizedTitle ? `· ${current.romanizedTitle}` : ''}
            </p>
          )}

          <p className="text-base text-sub mt-3 line-clamp-2 sm:line-clamp-3 max-w-xl leading-relaxed">
            {current.synopsis}
          </p>

          <p className="text-sm font-medium text-mute mt-4">Gratis, Sub Indo. Tanpa daftar, tanpa langganan.</p>

          <div className="flex items-center gap-3 mt-5 flex-wrap">
            <Link
              href={`/watch/${current.slug}/${current.latestEpisode || 1}`}
              className="inline-flex items-center gap-2 h-12 px-6 sm:px-8 rounded-lg bg-accent hover:bg-accent-strong active:scale-[0.98] text-white font-semibold text-base transition-colors duration-200 glow-accent"
            >
              <Play className="w-5 h-5 fill-white" aria-hidden="true" />
              Tonton Sekarang
            </Link>

            <Link
              href={`/donghua/${current.slug}`}
              className="inline-flex items-center gap-2 h-12 px-5 sm:px-6 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 backdrop-blur-sm text-white font-semibold text-base transition-colors duration-200"
            >
              <Info className="w-5 h-5" aria-hidden="true" />
              Detail
            </Link>

            <button
              onClick={() => toggleWatchlist(current.id)}
              aria-pressed={inWatchlist}
              aria-label={inWatchlist ? 'Hapus dari Watchlist' : 'Simpan ke Watchlist'}
              title={inWatchlist ? 'Tersimpan di Watchlist' : 'Simpan ke Watchlist'}
              className={`w-12 h-12 rounded-full border transition-colors duration-200 flex items-center justify-center ${
                inWatchlist
                  ? 'bg-accent border-accent text-white'
                  : 'bg-black/40 border-white/30 text-white hover:bg-white/15'
              }`}
            >
              {inWatchlist ? (
                <Check className="w-5 h-5 stroke-[2.5]" aria-hidden="true" />
              ) : (
                <Bookmark className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {count > 1 && (
          <div className="absolute bottom-3 left-4 right-4 sm:left-auto sm:right-6 flex items-center justify-between sm:justify-end gap-2">
            <div className="flex items-center" role="group" aria-label="Pilih slide">
              {featuredList.map((item, idx) => (
                <button
                  key={item.id}
                  onClick={() => setCurrentIndex(idx)}
                  aria-label={`Slide ${idx + 1}: ${item.title}`}
                  aria-current={idx === currentIndex ? 'true' : undefined}
                  className="group/dot h-11 min-w-11 flex items-center justify-center"
                >
                  <span
                    className={`block h-1 rounded-full transition-all duration-300 ${
                      idx === currentIndex ? 'w-7 bg-accent' : 'w-3 bg-white/40 group-hover/dot:bg-white/70'
                    }`}
                  />
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setUserPaused((p) => !p)}
                aria-label={userPaused ? 'Lanjutkan rotasi slide' : 'Jeda rotasi slide'}
                className="w-11 h-11 rounded-full bg-black/50 hover:bg-black/75 border border-white/25 text-white transition-colors flex items-center justify-center"
              >
                {userPaused ? <Play className="w-4 h-4 fill-white" aria-hidden="true" /> : <Pause className="w-4 h-4" aria-hidden="true" />}
              </button>
              <button
                onClick={prevSlide}
                aria-label="Slide sebelumnya"
                className="hidden sm:flex w-11 h-11 rounded-full bg-black/50 hover:bg-black/75 border border-white/25 text-white transition-colors items-center justify-center"
              >
                <ChevronLeft className="w-5 h-5" aria-hidden="true" />
              </button>
              <button
                onClick={nextSlide}
                aria-label="Slide berikutnya"
                className="hidden sm:flex w-11 h-11 rounded-full bg-black/50 hover:bg-black/75 border border-white/25 text-white transition-colors items-center justify-center"
              >
                <ChevronRight className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
