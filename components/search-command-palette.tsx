'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Star } from 'lucide-react';
import { fetchSearch } from '@/lib/client/live';
import { Drakor } from '@/types/donghua';
import { TextTabs } from '@/components/page-kit';

interface SearchCommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

const TYPE_OPTIONS = [
  { value: 'all', label: 'Semua' },
  { value: 'series', label: 'Serial' },
  { value: 'movie', label: 'Film' },
] as const;

export function SearchCommandPalette({ isOpen, onClose }: SearchCommandPaletteProps) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [selectedType, setSelectedType] = useState<'all' | 'series' | 'movie'>('all');
  const [results, setResults] = useState<Drakor[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }
    const t = setTimeout(() => {
      fetchSearch(query.trim())
        .then((d) => setResults(d.items))
        .catch(() => setResults([]));
    }, 400);
    return () => clearTimeout(t);
  }, [query]);

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => inputRef.current?.focus(), 50);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const filtered = results.filter((item) => selectedType === 'all' || item.type === selectedType);

  const handleClose = () => {
    setQuery('');
    onClose();
  };

  const go = (href: string) => {
    handleClose();
    router.push(href);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-0 sm:pt-20 sm:px-4 bg-canvas/85 backdrop-blur-sm"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-label="Cari drama"
    >
      <div
        className="w-full max-w-2xl bg-surface sm:rounded-md ring-1 ring-line-strong shadow-2xl overflow-hidden flex flex-col max-h-[100dvh] sm:max-h-[78vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-5 border-b border-line">
          <Search className="w-5 h-5 text-mute shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Judul, aktor, atau hangul…"
            aria-label="Cari drama"
            className="w-full h-16 bg-transparent text-ink placeholder:text-faint text-lg outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          <button onClick={handleClose} className="h-11 px-2 text-sm text-mute hover:text-ink shrink-0">
            Tutup
          </button>
        </div>

        <div className="flex items-center justify-between px-5 border-b border-line">
          <TextTabs label="Format" options={TYPE_OPTIONS} value={selectedType} onChange={setSelectedType} />
          {query.trim() && <span className="text-xs text-mute tabular-nums">{filtered.length} hasil</span>}
        </div>

        <div className="overflow-y-auto">
          {filtered.length > 0 ? (
            <ul className="divide-y divide-line">
              {filtered.map((item) => (
                <li key={item.id}>
                  <button
                    onClick={() => go(`/donghua/${item.slug}`)}
                    className="group w-full flex items-center gap-4 px-5 py-3 text-left hover:bg-white/[0.03] focus-visible:bg-white/[0.03] transition-colors"
                  >
                    <span className="w-10 aspect-[2/3] rounded-sm overflow-hidden bg-elevated shrink-0 ring-1 ring-line">
                      <img src={item.posterUrl} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[15px] text-ink group-hover:text-accent truncate transition-colors">{item.title}</span>
                      <span className="text-xs text-mute flex flex-wrap gap-x-1.5 mt-0.5 tabular-nums">
                        <span>{item.type === 'movie' ? 'Film' : 'Serial'}</span>
                        {item.network && (
                          <>
                            <span className="text-faint" aria-hidden="true">/</span>
                            <span>{item.network}</span>
                          </>
                        )}
                        {item.rating > 0 && (
                          <>
                            <span className="text-faint" aria-hidden="true">/</span>
                            <span className="inline-flex items-center gap-0.5 text-warn">
                              <Star className="w-3 h-3 fill-warn" aria-hidden="true" />
                              {item.rating}
                            </span>
                          </>
                        )}
                        {item.hangulTitle && (
                          <>
                            <span className="text-faint" aria-hidden="true">/</span>
                            <span className="truncate">{item.hangulTitle}</span>
                          </>
                        )}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : query.trim() ? (
            <div className="px-5 py-10">
              <p className="font-display text-2xl text-ink">Tidak ada hasil untuk &ldquo;{query}&rdquo;.</p>
              <p className="text-sm text-mute mt-1">Coba nama aktor atau judul dalam bahasa Inggris.</p>
              <button
                onClick={() => go(`/katalog?q=${encodeURIComponent(query.trim())}`)}
                className="mt-4 h-11 text-sm text-accent hover:text-accent-strong"
              >
                Cari di katalog lengkap
              </button>
            </div>
          ) : (
            <p className="px-5 py-10 text-sm text-mute">Ketik untuk mencari. Tekan Esc untuk menutup.</p>
          )}
        </div>
      </div>
    </div>
  );
}
