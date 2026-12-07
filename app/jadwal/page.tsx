'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Play } from 'lucide-react';
import { fetchSchedule } from '@/lib/client/live';
import { ScheduleEntry, ScheduleStatus } from '@/types/donghua';
import { getTodayWIBDay } from '@/lib/utils';
import { PageHeader, TextTabs, EmptyState, btnGhost } from '@/components/page-kit';

const WEEK = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'] as const;
const DAY_OPTIONS = [...WEEK.map((d) => ({ value: d as string, label: d as React.ReactNode })), { value: 'Semua Hari', label: 'Seminggu' }];
const STATUS_OPTIONS = [
  { value: 'all', label: 'Semua' },
  { value: 'aired', label: 'Sudah tayang' },
  { value: 'upcoming', label: 'Segera' },
] as const;

// Sumber kadang mengisi airTime dengan placeholder ("Jadwal hari"), jadi
// hanya tampilkan bila memang berbentuk jam.
const validTime = (t?: string) => (t && /\d{1,2}[:.]\d{2}/.test(t) ? t : null);

export default function SchedulePage() {
  const todayWIB = getTodayWIBDay();
  const [selectedDay, setSelectedDay] = useState<string>(todayWIB);
  const [statusFilter, setStatusFilter] = useState<'all' | ScheduleStatus>('all');
  const [allSchedules, setAllSchedules] = useState<ScheduleEntry[] | null>(null);
  const [loadError, setLoadError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let alive = true;
    fetchSchedule()
      .then((d) => {
        if (!alive) return;
        setAllSchedules(d.items);
        setLoadError('');
      })
      .catch((e) => alive && setLoadError(e?.message || 'Gagal memuat jadwal'));
    return () => {
      alive = false;
    };
  }, [attempt]);

  const items = allSchedules || [];
  const filtered = items.filter(
    (item) =>
      (selectedDay === 'Semua Hari' || item.dayOfWeek === selectedDay) &&
      (statusFilter === 'all' || item.status === statusFilter),
  );
  const days = selectedDay === 'Semua Hari' ? WEEK.filter((d) => filtered.some((i) => i.dayOfWeek === d)) : [selectedDay];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
      <PageHeader
        title="Jadwal tayang"
        meta={<>Hari ini <span className="text-ink">{todayWIB}</span>, zona WIB</>}
        description="Hari rilis episode baru untuk drakor yang sedang tayang. Sumber hanya mencantumkan hari, jadi jam tayang tidak ditampilkan."
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-x-8 gap-y-1 mb-6 border-b border-line">
        <TextTabs
          label="Hari"
          options={DAY_OPTIONS.map((o) => ({
            value: o.value,
            label:
              o.value === todayWIB ? (
                <>
                  {o.label}
                  <span className="ml-1 text-accent" aria-label="(hari ini)">•</span>
                </>
              ) : (
                o.label
              ),
          }))}
          value={selectedDay}
          onChange={setSelectedDay}
        />
        <TextTabs label="Status" options={STATUS_OPTIONS} value={statusFilter} onChange={setStatusFilter} />
      </div>

      {loadError ? (
        <EmptyState
          title="Jadwal gagal dimuat."
          body={`Sumber data sedang tidak merespons (${loadError}).`}
          action={
            <button onClick={() => setAttempt((a) => a + 1)} className={btnGhost}>
              Coba lagi
            </button>
          }
        />
      ) : allSchedules === null ? (
        <p className="py-16 text-sm text-mute">Memuat jadwal…</p>
      ) : filtered.length === 0 ? (
        <EmptyState
          title={selectedDay === 'Semua Hari' ? 'Belum ada jadwal.' : `Tidak ada rilis hari ${selectedDay}.`}
          body="Coba pilih hari lain atau tampilkan seluruh minggu."
          action={
            <button
              onClick={() => {
                setSelectedDay('Semua Hari');
                setStatusFilter('all');
              }}
              className={btnGhost}
            >
              Lihat seminggu
            </button>
          }
        />
      ) : (
        <div className="space-y-10">
          {days.map((day) => {
            const rows = filtered.filter((i) => i.dayOfWeek === day);
            return (
              <section key={day} className="grid grid-cols-1 md:grid-cols-[180px_1fr] gap-x-8 gap-y-3">
                <h2 className="font-display text-3xl text-ink md:sticky md:top-24 self-start">
                  {day}
                  {day === todayWIB && <span className="block text-sm font-sans text-accent mt-1">Hari ini</span>}
                  <span className="block text-sm font-sans text-mute mt-1">{rows.length} judul</span>
                </h2>
                <ol className="divide-y divide-line border-t border-line">
                  {rows.map((item) => {
                    const drama = item.drakor || item.donghua;
                    const time = validTime(item.airTime);
                    return (
                      <li key={item.id} className="group flex items-center gap-4 py-3">
                        <Link href={`/donghua/${drama?.slug || ''}`} className="w-12 sm:w-14 aspect-[2/3] rounded-sm overflow-hidden bg-elevated shrink-0 ring-1 ring-line">
                          <img src={drama?.posterUrl} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" loading="lazy" />
                        </Link>
                        <div className="min-w-0 flex-1">
                          <Link
                            href={`/donghua/${drama?.slug || ''}`}
                            className="block text-[15px] font-medium text-ink group-hover:text-accent transition-colors line-clamp-1"
                          >
                            {drama?.title}
                          </Link>
                          <p className="text-xs text-mute mt-0.5 flex flex-wrap gap-x-1.5 tabular-nums">
                            <span>Ep {item.episodeNumber}</span>
                            {item.network && (
                              <>
                                <span className="text-faint" aria-hidden="true">/</span>
                                <span>{item.network}</span>
                              </>
                            )}
                            {time && (
                              <>
                                <span className="text-faint" aria-hidden="true">/</span>
                                <span>{time} WIB</span>
                              </>
                            )}
                            <span className="text-faint" aria-hidden="true">/</span>
                            <span className={item.status === 'aired' ? 'text-accent' : 'text-sub'}>
                              {item.status === 'aired' ? 'Sudah tayang' : 'Segera'}
                            </span>
                          </p>
                        </div>
                        {item.status === 'aired' ? (
                          <Link
                            href={`/watch/${drama?.slug}/${item.episodeNumber}`}
                            aria-label={`Tonton ${drama?.title} episode ${item.episodeNumber}`}
                            className="h-11 px-3 rounded-md text-accent hover:bg-accent hover:text-on-accent transition-colors flex items-center gap-1.5 text-sm font-medium shrink-0"
                          >
                            <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                            <span className="hidden sm:inline">Tonton</span>
                          </Link>
                        ) : (
                          <Link
                            href={`/donghua/${drama?.slug}`}
                            className="h-11 px-3 rounded-md text-mute hover:text-ink transition-colors flex items-center text-sm shrink-0"
                          >
                            Detail
                          </Link>
                        )}
                      </li>
                    );
                  })}
                </ol>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
