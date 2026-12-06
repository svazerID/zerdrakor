'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Calendar, Clock, ArrowRight, Play, Tv } from 'lucide-react';
import { ScheduleEntry } from '@/types/donghua';
import { getTodayWIBDay } from '@/lib/utils';

interface SchedulePreviewProps {
  schedules: ScheduleEntry[];
  showAllLink?: boolean;
}

const DAYS: Array<'Senin' | 'Selasa' | 'Rabu' | 'Kamis' | 'Jumat' | 'Sabtu' | 'Minggu'> = [
  'Senin',
  'Selasa',
  'Rabu',
  'Kamis',
  'Jumat',
  'Sabtu',
  'Minggu',
];

export function SchedulePreview({ schedules, showAllLink = true }: SchedulePreviewProps) {
  const todayWIB = getTodayWIBDay();
  const [selectedDay, setSelectedDay] = useState<string>(todayWIB);

  const daySchedules = schedules.filter((s) => s.dayOfWeek === selectedDay);

  return (
    <div className="w-full border-t border-line-strong pt-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div>
          <h2 className="text-2xl sm:text-3xl text-ink leading-tight">Jadwal tayang minggu ini</h2>
          <p className="text-sm text-mute mt-1">Hari tayang drakor ongoing, zona WIB.</p>
        </div>

        {showAllLink && (
          <Link
            href="/jadwal"
            className="text-sm text-mute hover:text-ink flex items-center gap-1 group self-start sm:self-auto min-h-11"
          >
            <span>Semua Jadwal Mingguan</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        )}
      </div>

      {/* Day Selector Buttons */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-4 scrollbar-none">
        {DAYS.map((day) => {
          const isToday = day === todayWIB;
          const isSelected = day === selectedDay;
          return (
            <button
              key={day}
              onClick={() => setSelectedDay(day)}
              className={`min-h-11 px-4 rounded-md text-sm font-medium transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                isSelected
                  ? 'bg-ink text-canvas font-semibold'
                  : 'text-mute hover:text-ink border border-line hover:border-line-strong'
              }`}
            >
              <span>{day}</span>
              {isToday && (
                <span className={isSelected ? 'text-canvas/60 font-normal' : 'text-accent'}>· hari ini</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Schedule List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 border-t border-line">
        {daySchedules.length > 0 ? (
          daySchedules.map((item) => {
            const drama = item.drakor || item.donghua;
            return (
              <div
                key={item.id}
                className="flex items-center justify-between py-3 border-b border-line group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {drama?.posterUrl && (
                    <div className="w-11 h-16 rounded-sm overflow-hidden bg-elevated shrink-0">
                      <img
                        src={drama.posterUrl}
                        alt={drama.title}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="flex items-center gap-1 text-xs font-bold text-accent-soft whitespace-nowrap">
                        <Clock className="w-3 h-3" aria-hidden="true" />
                        {item.airTime}
                      </span>
                      {item.network && (
                        <>
                          <span className="text-faint text-xs" aria-hidden="true">·</span>
                          <span className="text-xs text-sub font-medium bg-line px-1.5 py-0.5 rounded">
                            {item.network}
                          </span>
                        </>
                      )}
                      <span className="text-faint text-xs" aria-hidden="true">·</span>
                      <span
                        className={`text-xs font-medium px-1.5 py-0.5 rounded whitespace-nowrap ${
                          item.status === 'aired'
                            ? 'bg-ok/15 text-ok border border-ok/40'
                            : 'bg-warn/15 text-warn border border-warn/40'
                        }`}
                      >
                        {item.status === 'aired' ? 'Sudah Tayang' : 'Segera Tayang'}
                      </span>
                    </div>
                    <Link
                      href={`/donghua/${drama?.slug || ''}`}
                      className="font-semibold text-sm text-ink hover:text-accent-soft transition-colors block truncate"
                    >
                      {drama?.title || 'Judul Drama Korea'}
                    </Link>
                    <p className="text-xs text-mute mt-0.5">
                      Ep {item.episodeNumber}
                      {item.network ? ` · ${item.network}` : ''}
                      {/\d/.test(item.airTime) ? ` · ${item.airTime}` : ''}
                      <span className={item.status === 'aired' ? 'text-ok' : 'text-warn'}>
                        {item.status === 'aired' ? ' · sudah tayang' : ' · segera tayang'}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="shrink-0 pl-2">
                  {item.status === 'aired' ? (
                    <Link
                      href={`/watch/${drama?.slug}/${item.episodeNumber}`}
                      className="h-11 px-3 rounded-md text-accent hover:bg-accent hover:text-on-accent transition-colors flex items-center gap-1.5 text-sm font-medium"
                      title="Tonton sekarang"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span className="hidden sm:inline">Nonton</span>
                    </Link>
                  ) : (
                    <Link
                      href={`/donghua/${drama?.slug}`}
                      className="h-11 px-3 rounded-md text-mute hover:text-ink transition-colors flex items-center text-sm"
                      title="Detail drama"
                    >
                      Detail
                    </Link>
                  )}
                </div>
              </div>
            );
          })
        ) : (
          <div className="col-span-full py-8 text-center">
            <Calendar className="w-8 h-8 text-faint mx-auto mb-2" />
            <p className="text-sm text-mute font-medium">
              Tidak ada jadwal tayang drakor pada hari {selectedDay}.
            </p>
            <p className="text-xs text-mute mt-1">
              Silakan pilih hari lain untuk melihat rilis episode terbaru.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
