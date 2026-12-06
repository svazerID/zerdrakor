import { getVideosPage, mapVideoToSeries } from '@/lib/server/drakor-api';
import { failFrom, intParam, ok, preflight } from '@/lib/server/public-api';
import type { Drakor } from '@/types/donghua';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const page = intParam(new URL(req.url).searchParams.get('page'), 1, 1, 500);
    const { items, total, pages } = await getVideosPage(page);
    // One upstream page lists episodes; collapse to one entry per series.
    const seen = new Set<string>();
    const series: Drakor[] = [];
    for (const v of items) {
      const d = mapVideoToSeries(v);
      if (!Number(v.cat_id ?? v.cid) || seen.has(d.id)) continue;
      seen.add(d.id);
      series.push(d);
    }
    return ok(series, { meta: { page, totalPages: pages, totalEpisodes: total }, maxAge: 120 });
  } catch (e) {
    return failFrom(e);
  }
}

export const OPTIONS = preflight;
