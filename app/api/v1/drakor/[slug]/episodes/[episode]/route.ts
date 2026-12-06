import { getSeriesDetail } from '@/lib/server/drakor-api';
import { fail, failFrom, ok, preflight, resolveCatId, withStreamUrls } from '@/lib/server/public-api';

export const dynamic = 'force-dynamic';

export async function GET(req: Request, ctx: { params: Promise<{ slug: string; episode: string }> }) {
  try {
    const { slug, episode } = await ctx.params;
    const epNum = Number(episode);
    if (!Number.isInteger(epNum) || epNum < 1) return fail(400, 'Nomor episode tidak valid');
    const catId = await resolveCatId(slug);
    if (!catId) return fail(404, 'Drakor tidak ditemukan');

    const detail = await getSeriesDetail(catId);
    const episodes = detail.episodes ?? [];
    const idx = episodes.findIndex((e) => e.episodeNumber === epNum);
    if (idx < 0) return fail(404, `Episode ${epNum} tidak ditemukan`);

    const origin = new URL(req.url).origin;
    return ok(
      {
        drakor: { id: detail.id, slug: detail.slug, title: detail.title, posterUrl: detail.posterUrl },
        episode: withStreamUrls(episodes[idx], origin),
        prevEpisode: episodes[idx - 1]?.episodeNumber ?? null,
        nextEpisode: episodes[idx + 1]?.episodeNumber ?? null,
      },
      { maxAge: 600 },
    );
  } catch (e) {
    return failFrom(e);
  }
}

export const OPTIONS = preflight;
