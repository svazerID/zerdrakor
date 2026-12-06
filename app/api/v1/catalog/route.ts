import { failFrom, intParam, ok, preflight, queryCatalog } from '@/lib/server/public-api';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const sp = new URL(req.url).searchParams;
    const { items, ...meta } = await queryCatalog({
      q: (sp.get('q') || '').trim(),
      genre: sp.get('genre') || 'all',
      type: sp.get('type') || 'all',
      status: sp.get('status') || 'all',
      sort: sp.get('sort') || 'popular',
      page: intParam(sp.get('page'), 1, 1, 10000),
      pageSize: intParam(sp.get('pageSize'), 20, 1, 40),
    });
    return ok(items, { meta });
  } catch (e) {
    return failFrom(e);
  }
}

export const OPTIONS = preflight;
