'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Search, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { fetchCatalog, type CatalogData } from '@/lib/client/live';
import { DonghuaCard } from '@/components/donghua-card';
import { PageHeader, TextTabs, EmptyState, btnGhost } from '@/components/page-kit';
import { DramaType, DramaStatus } from '@/types/donghua';

const TYPE_OPTIONS = [
  { value: 'all', label: 'Semua' },
  { value: 'series', label: 'Serial' },
  { value: 'movie', label: 'Film' },
] as const;

const STATUS_OPTIONS = [
  { value: 'all', label: 'Semua status' },
  { value: 'ongoing', label: 'Sedang tayang' },
  { value: 'completed', label: 'Tamat' },
] as const;

function CatalogContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialSearch = searchParams.get('q') || '';
  const initialGenre = searchParams.get('genre') || 'all';
  const initialType = (searchParams.get('type') as DramaType | 'all') || 'all';
  const initialStatus = (searchParams.get('status') as DramaStatus | 'all') || 'all';
  const initialSort = searchParams.get('sort') || 'popular';

  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [selectedGenre, setSelectedGenre] = useState(initialGenre);
  const [selectedType, setSelectedType] = useState<DramaType | 'all'>(initialType);
  const [selectedStatus, setSelectedStatus] = useState<DramaStatus | 'all'>(initialStatus);
  const [sortBy, setSortBy] = useState(initialSort);
  const [page, setPage] = useState(1);
  const [data, setData] = useState<CatalogData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Live catalog: filtering/sorting happens server-side over the full
  // upstream catalogue, not over a hardcoded list. Search is debounced.
  useEffect(() => {
    const t = setTimeout(() => {
      setLoading(true);
      fetchCatalog({ q: searchQuery, genre: selectedGenre, type: selectedType, status: selectedStatus, sort: sortBy, page, pageSize: 40 })
        .then((d) => {
          setData(d);
          setError('');
        })
        .catch((e) => setError(e?.message || 'Gagal memuat katalog'))
        .finally(() => setLoading(false));
    }, 400);
    return () => clearTimeout(t);
  }, [searchQuery, selectedGenre, selectedType, selectedStatus, sortBy, page]);

  const filteredList = data?.items || [];
  const GENRES = data?.genres || [];
  const total = data?.total || 0;
  const totalPages = data?.totalPages || 1;

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedGenre('all');
    setSelectedType('all');
    setSelectedStatus('all');
    setSortBy('popular');
    setPage(1);
    router.push('/katalog');
  };

  const hasActiveFilters =
    searchQuery !== '' || selectedGenre !== 'all' || selectedType !== 'all' || selectedStatus !== 'all';

  // Setiap perubahan filter kembali ke halaman 1.
  const withReset = <T,>(set: (v: T) => void) => (v: T) => {
    set(v);
    setPage(1);
  };

  const pager = totalPages > 1 && (
    <nav className="flex items-center gap-1 text-sm text-mute tabular-nums" aria-label="Halaman katalog">
      <button
        onClick={() => setPage((p) => Math.max(1, p - 1))}
        disabled={page <= 1}
        aria-label="Halaman sebelumnya"
        className="w-11 h-11 flex items-center justify-center hover:text-ink disabled:opacity-30 disabled:pointer-events-none"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>
      <span>
        {page} <span className="text-faint">/</span> {totalPages}
      </span>
      <button
        onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
        disabled={page >= totalPages}
        aria-label="Halaman berikutnya"
        className="w-11 h-11 flex items-center justify-center hover:text-ink disabled:opacity-30 disabled:pointer-events-none"
      >
        <ChevronRight className="w-4 h-4" />
      </button>
    </nav>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
      <PageHeader
        title="Katalog"
        description="Serial dan film Korea dengan subtitle Indonesia. Cari judul, aktor, atau jaringan TV."
        meta={loading && !data ? 'Memuat…' : `${total.toLocaleString('id-ID')} judul`}
      />

      {/* Pencarian: garis bawah saja, bukan kotak */}
      <div className="relative max-w-2xl mb-6">
        <Search className="w-5 h-5 text-mute absolute left-0 top-1/2 -translate-y-1/2" aria-hidden="true" />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => withReset(setSearchQuery)(e.target.value)}
          placeholder="Judul, aktor, atau tvN…"
          aria-label="Cari di katalog"
          className="w-full bg-transparent border-0 border-b border-line-strong focus:border-ink pl-8 pr-10 py-3 text-lg text-ink placeholder:text-faint outline-none transition-colors [&::-webkit-search-cancel-button]:hidden"
        />
        {searchQuery && (
          <button
            onClick={() => withReset(setSearchQuery)('')}
            className="absolute right-0 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center text-mute hover:text-ink"
            aria-label="Bersihkan pencarian"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Filter */}
      <div className="flex flex-col gap-1 mb-8">
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-1">
          <div className="flex flex-wrap items-center gap-x-8 gap-y-1">
            <TextTabs label="Format" options={TYPE_OPTIONS} value={selectedType} onChange={withReset(setSelectedType)} />
            <TextTabs label="Status" options={STATUS_OPTIONS} value={selectedStatus} onChange={withReset(setSelectedStatus)} />
          </div>
          <label className="flex items-center gap-2 text-sm text-mute min-h-11">
            Urutkan
            <select
              value={sortBy}
              onChange={(e) => withReset(setSortBy)(e.target.value)}
              className="bg-transparent text-ink outline-none cursor-pointer border-b border-line-strong py-1"
            >
              <option value="popular">Terpopuler</option>
              <option value="rating">Rating tertinggi</option>
              <option value="latest">Terbaru</option>
              <option value="title-asc">Judul A–Z</option>
              <option value="title-desc">Judul Z–A</option>
            </select>
          </label>
        </div>

        {GENRES.length > 0 && (
          <div className="flex flex-nowrap sm:flex-wrap items-center gap-x-4 gap-y-0 border-t border-line pt-2 text-sm overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 [&>button]:shrink-0 [&>button]:whitespace-nowrap">
            {[{ id: 'all', slug: 'all', name: 'Semua genre' }, ...GENRES].map((g) => {
              const active = selectedGenre === g.slug;
              return (
                <button
                  key={g.id}
                  onClick={() => withReset(setSelectedGenre)(g.slug)}
                  aria-pressed={active}
                  className={`min-h-11 transition-colors ${
                    active ? 'text-accent' : 'text-mute hover:text-ink'
                  }`}
                >
                  {g.name}
                </button>
              );
            })}
            {hasActiveFilters && (
              <button onClick={handleResetFilters} className="min-h-11 ml-auto text-sub hover:text-ink underline underline-offset-4 decoration-line-strong">
                Hapus filter
              </button>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-4 mb-5 text-sm text-mute min-h-11">
        <p aria-live="polite">
          {loading
            ? 'Memuat…'
            : searchQuery
              ? <>Hasil untuk <span className="text-ink">&ldquo;{searchQuery}&rdquo;</span></>
              : `Menampilkan ${filteredList.length} dari ${total.toLocaleString('id-ID')}`}
          {error && <span className="text-bad ml-2">{error}</span>}
        </p>
        {pager}
      </div>

      {filteredList.length > 0 ? (
        <>
          <div
            className={`grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-x-4 gap-y-8 sm:gap-x-5 transition-opacity ${
              loading ? 'opacity-50' : ''
            }`}
          >
            {filteredList.map((item) => (
              <DonghuaCard key={item.id} donghua={item} />
            ))}
          </div>
          {pager && <div className="flex justify-center mt-10 border-t border-line pt-4">{pager}</div>}
        </>
      ) : loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-x-4 gap-y-8 sm:gap-x-5" aria-hidden="true">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i}>
              <div className="aspect-[2/3] rounded-sm bg-elevated animate-pulse" />
              <div className="h-3 w-3/4 bg-elevated rounded-sm mt-3" />
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          title="Tidak ada yang cocok."
          body="Coba kata kunci lain, misalnya nama aktor, atau kurangi filter."
          action={
            <button onClick={handleResetFilters} className={btnGhost}>
              Hapus semua filter
            </button>
          }
        />
      )}
    </div>
  );
}

export default function CatalogPage() {
  return (
    <Suspense fallback={<div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 text-mute text-sm">Memuat katalog…</div>}>
      <CatalogContent />
    </Suspense>
  );
}
