import { fail, failFrom, ok, preflight, searchWithFallback } from '@/lib/server/public-api';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const q = (new URL(req.url).searchParams.get('q') || '').trim();
  if (!q) return fail(400, 'Parameter "q" wajib diisi');
  try {
    const items = await searchWithFallback(q);
    return ok(items, { meta: { query: q, total: items.length } });
  } catch (e) {
    return failFrom(e);
  }
}

export const OPTIONS = preflight;
