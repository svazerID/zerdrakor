import { getSeriesDetail } from '@/lib/server/drakor-api';
import { episodeSummary, fail, failFrom, ok, preflight, resolveCatId } from '@/lib/server/public-api';

export const dynamic = 'force-dynamic';

export async function GET(_req: Request, ctx: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await ctx.params;
    const catId = await resolveCatId(slug);
    if (!catId) return fail(404, 'Drakor tidak ditemukan');
    const detail = await getSeriesDetail(catId);
    return ok({ ...detail, episodes: detail.episodes?.map(episodeSummary) ?? [] });
  } catch (e) {
    return failFrom(e);
  }
}

export const OPTIONS = preflight;
