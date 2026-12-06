import { getGenres } from '@/lib/server/drakor-api';
import { failFrom, ok, preflight } from '@/lib/server/public-api';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    return ok(await getGenres(), { maxAge: 3600 });
  } catch (e) {
    return failFrom(e);
  }
}

export const OPTIONS = preflight;
