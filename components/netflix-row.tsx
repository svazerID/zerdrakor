'use client';

import React, { useRef, useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';

interface NetflixRowProps {
  title: string;
  subtitle?: string;
  seeAllHref?: string;
  seeAllLabel?: string;
  children: React.ReactNode;
}

// Baris carousel horizontal. Link "Lihat Semua" selalu terlihat dan panah
// muncul saat hover atau fokus keyboard (bukan hover-only), dengan target
// sentuh >= 44px.
export function NetflixRow({ title, subtitle, seeAllHref, seeAllLabel, children }: NetflixRowProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);

  const updateArrows = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 8);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  }, []);

  useEffect(() => {
    updateArrows();
    window.addEventListener('resize', updateArrows);
    return () => window.removeEventListener('resize', updateArrows);
  }, [updateArrows]);

  const scrollBy = (dir: 1 | -1) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: 'smooth' });
  };

  const arrowBase =
    'absolute top-0 bottom-2 z-20 w-11 sm:w-12 bg-black/70 hover:bg-black/90 text-white transition-opacity duration-200 hidden md:flex items-center justify-center opacity-0 group-hover/row:opacity-100 focus-visible:opacity-100';

  return (
    <section className="group/row relative" aria-label={title}>
      <div className="flex items-end justify-between gap-3 mb-3 px-4 sm:px-6">
        <div className="min-w-0">
          <h2 className="text-lg sm:text-xl font-semibold tracking-[-0.01em] text-ink">{title}</h2>
          {subtitle && <p className="text-sm text-mute mt-0.5">{subtitle}</p>}
        </div>
        {seeAllHref && (
          <Link
            href={seeAllHref}
            className="inline-flex items-center gap-1 min-h-11 text-sm font-medium text-accent-soft hover:text-white transition-colors shrink-0"
          >
            <span className="sm:hidden">Semua</span>
            <span className="hidden sm:inline">{seeAllLabel || 'Lihat Semua'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        )}
      </div>

      <div className="relative">
        {canLeft && (
          <button onClick={() => scrollBy(-1)} aria-label={`Geser ${title} ke kiri`} className={`${arrowBase} left-0 rounded-r-lg`}>
            <ChevronLeft className="w-7 h-7" aria-hidden="true" />
          </button>
        )}

        <div
          ref={scrollRef}
          onScroll={updateArrows}
          className="flex gap-3 overflow-x-auto no-scrollbar scroll-smooth px-4 sm:px-6 pb-2 pt-1 snap-x snap-mandatory scroll-px-4 sm:scroll-px-6"
        >
          {children}
        </div>

        {canRight && (
          <button onClick={() => scrollBy(1)} aria-label={`Geser ${title} ke kanan`} className={`${arrowBase} right-0 rounded-l-lg`}>
            <ChevronRight className="w-7 h-7" aria-hidden="true" />
          </button>
        )}
      </div>
    </section>
  );
}
