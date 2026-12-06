// Shared plumbing for the public, versioned API under /api/v1.
// Unlike the internal /api/* routes (consumed only by our own pages), v1 is
// meant for third-party clients: stable JSON envelope, CORS, cache headers.
import { NextResponse } from 'next/server';
import type { Drakor, Episode } from '@/types/donghua';
import { getCategoriesMapped, parseCatId, searchSeries, slugify } from '@/lib/server/drakor-api';

export const API_VERSION = 'v1';

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Max-Age': '86400',
};

export function ok<T>(data: T, opts: { meta?: Record<string, unknown>; maxAge?: number } = {}) {
  const maxAge = opts.maxAge ?? 300;
  return NextResponse.json(
    { success: true, data, ...(opts.meta ? { meta: opts.meta } : {}) },
    {
      headers: {
        ...CORS_HEADERS,
        'Cache-Control': `public, max-age=60, s-maxage=${maxAge}, stale-while-revalidate=${maxAge * 2}`,
      },
    },
  );
}

export function fail(status: number, message: string) {
  return NextResponse.json(
    { success: false, error: { status, message } },
    { status, headers: { ...CORS_HEADERS, 'Cache-Control': 'no-store' } },
  );
}

/** Map a thrown upstream error to a response; "not found" errors become 404. */
export function failFrom(e: unknown) {
  const msg = (e as any)?.message || 'Upstream failed';
  return fail(/not found/i.test(msg) ? 404 : 502, msg);
}

export function preflight() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export function intParam(raw: string | null, fallback: number, min: number, max: number): number {
  const n = Math.trunc(Number(raw));
  if (!Number.isFinite(n) || raw === null || raw === '') return fallback;
  return Math.min(max, Math.max(min, n));
}

/** Resolve a slug (`title-1234`), `cat-1234` or bare id to the upstream numeric id. */
export async function resolveCatId(slug: string): Promise<number | null> {
  const direct = parseCatId(slug);
  if (direct) return direct;
  // Old-style slug without an id suffix: fall back to a title search.
  const hits = await searchSeries(slug.replace(/-/g, ' ')).catch(() => [] as Drakor[]);
  const hit = hits.find((h) => h.slug === slug) || hits[0];
  return hit ? parseCatId(hit.slug) : null;
}

/** Search upstream, falling back to a title substring match over the catalogue. */
export async function searchWithFallback(q: string): Promise<Drakor[]> {
  const items = await searchSeries(q);
  if (items.length > 0) return items;
  const needle = q.toLowerCase();
  const all = await getCategoriesMapped();
  return all.filter((d) => d.title.toLowerCase().includes(needle)).slice(0, 20);
}

export interface CatalogQuery {
  q?: string;
  genre?: string;
  type?: string;
  status?: string;
  sort?: string;
  page: number;
  pageSize: number;
}

export async function queryCatalog(p: CatalogQuery) {
  let items: Drakor[] = p.q ? await searchSeries(p.q) : await getCategoriesMapped();
  const genre = p.genre || 'all';
  if (genre !== 'all') {
    items = items.filter((d) => d.genres.some((g) => slugify(g) === genre || g.toLowerCase() === genre.toLowerCase()));
  }
  if (p.type && p.type !== 'all') items = items.filter((d) => d.type === p.type);
  if (p.status && p.status !== 'all') items = items.filter((d) => d.status === p.status);

  const sorted = [...items];
  const sort = p.sort || 'popular';
  if (sort === 'rating') sorted.sort((a, b) => b.rating - a.rating);
  else if (sort === 'latest') sorted.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  else if (sort === 'title-asc') sorted.sort((a, b) => a.title.localeCompare(b.title));
  else if (sort === 'title-desc') sorted.sort((a, b) => b.title.localeCompare(a.title));
  else sorted.sort((a, b) => b.views - a.views || b.rating - a.rating);

  const total = sorted.length;
  return {
    items: sorted.slice((p.page - 1) * p.pageSize, p.page * p.pageSize),
    total,
    page: p.page,
    pageSize: p.pageSize,
    totalPages: Math.max(1, Math.ceil(total / p.pageSize)),
  };
}

/** Lightweight episode listing for series detail (no stream URLs). */
export function episodeSummary(ep: Episode) {
  return {
    id: ep.id,
    episodeNumber: ep.episodeNumber,
    title: ep.title,
    thumbnailUrl: ep.thumbnailUrl ?? null,
    releasedAt: ep.releasedAt,
  };
}

/**
 * Upstream video files are plain http; browsers on https pages block them as
 * mixed content, so expose an https URL through our /api/stream proxy too.
 */
export function withStreamUrls(ep: Episode, origin: string) {
  return {
    ...episodeSummary(ep),
    sources: ep.videoSources.map((s) => ({
      id: s.id,
      name: s.name,
      quality: s.quality,
      type: s.type,
      url: s.url,
      streamUrl: `${origin}/api/stream?url=${encodeURIComponent(s.url)}`,
    })),
    subtitles: ep.subtitleSources,
  };
}
