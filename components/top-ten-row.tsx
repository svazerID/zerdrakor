'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { fetchRankings } from '@/lib/client/live';
import type { Drakor } from '@/types/donghua';
import { NetflixRow } from './netflix-row';

interface TopTenRowProps {
  /** Dipakai bila endpoint peringkat gagal atau kosong. */
  fallback: Drakor[];
}

// "Trending Now" ala Netflix: nomor peringkat raksasa berkontur di kiri
// poster, supaya urutan terbaca sekilas.
export function TopTenRow({ fallback }: TopTenRowProps) {
  const [items, setItems] = useState<Drakor[]>([]);

  useEffect(() => {
    let alive = true;
    fetchRankings('weekly')
      .then((d) => {
        if (!alive) return;
        const list = d.items
          .map((r) => r.drakor || r.donghua)
          .filter((x): x is Drakor => Boolean(x));
        setItems(list.length ? list : fallback);
      })
      .catch(() => alive && setItems(fallback));
    return () => {
      alive = false;
    };
  }, [fallback]);

  const top = items.slice(0, 10);
  if (top.length === 0) return null;

  return (
    <NetflixRow
      title="Top 10 Drakor Minggu Ini"
      subtitle="Paling banyak ditonton"
      seeAllHref="/peringkat"
      seeAllLabel="Papan Peringkat"
    >
      {top.map((item, i) => (
        <Link
          key={item.id}
          href={`/donghua/${item.slug}`}
          aria-label={`#${i + 1} ${item.title}`}
          className="group relative flex items-end shrink-0 snap-start h-[150px] sm:h-[200px] lg:h-[230px]"
        >
          <span
            aria-hidden="true"
            className="nf-rank-number font-display leading-[0.78] select-none text-[110px] sm:text-[170px] lg:text-[200px] pl-2 -mr-1 sm:-mr-2 tracking-[-0.04em]"
          >
            {i + 1}
          </span>
          <div className="relative z-10 h-full aspect-[3/4] rounded-sm overflow-hidden bg-elevated ring-1 ring-line transition-transform duration-200 group-hover:-translate-y-1">
            <img
              src={item.posterUrl}
              alt={item.title}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
              loading="lazy"
            />
          </div>
        </Link>
      ))}
    </NetflixRow>
  );
}
