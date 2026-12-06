import { getRankings } from '@/lib/server/drakor-api';
import { fail, failFrom, ok, preflight } from '@/lib/server/public-api';

export const dynamic = 'force-dynamic';

const PERIODS = ['daily', 'weekly', 'monthly'];

export async function GET(req: Request) {
  const period = new URL(req.url).searchParams.get('period') || 'weekly';
  if (!PERIODS.includes(period)) return fail(400, 'Parameter "period" harus daily, weekly, atau monthly');
  try {
    const items = (await getRankings(period)).map(({ rank, viewCount, score, drakor }) => ({ rank, viewCount, score, drakor }));
    return ok(items, { meta: { period } });
  } catch (e) {
    return failFrom(e);
  }
}

export const OPTIONS = preflight;
