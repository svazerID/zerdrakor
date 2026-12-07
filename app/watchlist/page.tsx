'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { X } from 'lucide-react';
import { useWatchlist } from '@/context/watchlist-context';
import { fetchDetail } from '@/lib/client/live';
import type { Drakor } from '@/types/donghua';
import { DonghuaCard } from '@/components/donghua-card';
import { PageHeader, TextTabs, EmptyState, btnPrimary } from '@/components/page-kit';

export default function WatchlistPage() {
  const { watchlistIds, removeFromWatchlist, clearWatchlist, isLoaded } = useWatchlist();

  const [filterStatus, setFilterStatus] = useState<'all' | 'ongoing' | 'completed'>('all');
  const [showConfirmClear, setShowConfirmClear] = useState(false);
  const [drakorList, setDrakorList] = useState<Drakor[]>([]);

  useEffect(() => {
    if (!isLoaded) return;
    Promise.all(
      watchlistIds.map(async (id) => {
        try {
          return await fetchDetail(id);
        } catch {
          return null;
        }
      }),
    ).then((items) => setDrakorList(items.filter((d) => Boolean(d)) as Drakor[]));
  }, [isLoaded, watchlistIds]);

  // Saring id yang sudah dihapus agar kartu langsung hilang tanpa menunggu fetch ulang.
  const saved = drakorList.filter((d) => watchlistIds.includes(d.id));
  const filtered = saved.filter((item) => filterStatus === 'all' || item.status === filterStatus);
  const ongoing = saved.filter((d) => d.status === 'ongoing').length;

  const clearControl =
    saved.length > 0 &&
    (showConfirmClear ? (
      <div className="flex items-center gap-1 text-sm">
        <span className="text-sub mr-1">Hapus semua?</span>
        <button
          onClick={() => {
            clearWatchlist();
            setShowConfirmClear(false);
          }}
          className="h-11 px-3 rounded-md text-bad hover:bg-bad/10 font-medium"
        >
          Ya, hapus
        </button>
        <button onClick={() => setShowConfirmClear(false)} className="h-11 px-3 rounded-md text-mute hover:text-ink">
          Batal
        </button>
      </div>
    ) : (
      <button
        onClick={() => setShowConfirmClear(true)}
        className="h-11 text-sm text-mute hover:text-ink underline underline-offset-4 decoration-line-strong"
      >
        Kosongkan daftar
      </button>
    ));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
      <PageHeader
        title="Watchlist"
        meta={isLoaded && saved.length > 0 ? `${saved.length} judul tersimpan` : undefined}
        description="Tersimpan di peramban ini saja, tanpa akun."
        actions={clearControl || undefined}
      />

      {saved.length > 0 && (
        <TextTabs
          label="Filter status"
          className="mb-8 border-b border-line"
          options={[
            { value: 'all', label: `Semua ${saved.length}` },
            { value: 'ongoing', label: `Sedang tayang ${ongoing}` },
            { value: 'completed', label: `Tamat ${saved.length - ongoing}` },
          ]}
          value={filterStatus}
          onChange={setFilterStatus}
        />
      )}

      {!isLoaded || (watchlistIds.length > 0 && drakorList.length === 0) ? (
        <p className="py-16 text-sm text-mute">Memuat watchlist…</p>
      ) : filtered.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-x-4 gap-y-8 sm:gap-x-5">
          {filtered.map((item) => (
            <div key={item.id} className="relative">
              <DonghuaCard donghua={item} />
              <button
                onClick={() => removeFromWatchlist(item.id)}
                className="mt-1 h-11 inline-flex items-center gap-1 text-xs text-mute hover:text-bad transition-colors"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
                Hapus
              </button>
            </div>
          ))}
        </div>
      ) : saved.length > 0 ? (
        <EmptyState title="Tidak ada di filter ini." body="Pilih filter lain untuk melihat judul tersimpan." />
      ) : (
        <EmptyState
          title="Belum ada yang disimpan."
          body="Tekan ikon bookmark di kartu atau halaman detail drama untuk menyimpannya di sini."
          action={
            <Link href="/katalog" className={btnPrimary}>
              Buka katalog
            </Link>
          }
        />
      )}
    </div>
  );
}
