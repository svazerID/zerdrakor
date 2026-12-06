import { getSchedule, normalizeDay } from '@/lib/server/drakor-api';
import { fail, failFrom, ok, preflight } from '@/lib/server/public-api';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const rawDay = new URL(req.url).searchParams.get('day');
  const day = rawDay ? normalizeDay(rawDay.charAt(0).toUpperCase() + rawDay.slice(1).toLowerCase()) : null;
  if (rawDay && !day) return fail(400, 'Parameter "day" harus Senin..Minggu');
  try {
    const all = await getSchedule();
    const items = (day ? all.filter((s) => s.dayOfWeek === day) : all).map(({ id, dayOfWeek, drakor }) => ({
      id,
      dayOfWeek,
      drakor,
    }));
    return ok(items, { meta: { day: day ?? 'all', total: items.length }, maxAge: 1800 });
  } catch (e) {
    return failFrom(e);
  }
}

export const OPTIONS = preflight;
