import { API_VERSION, ok, preflight } from '@/lib/server/public-api';

export const dynamic = 'force-dynamic';

const ENDPOINTS = [
  { method: 'GET', path: '/api/v1', description: 'Daftar endpoint (halaman ini)' },
  { method: 'GET', path: '/api/v1/latest', params: { page: 'nomor halaman, default 1' }, description: 'Drakor yang baru update episode, terbaru dulu' },
  {
    method: 'GET',
    path: '/api/v1/catalog',
    params: {
      q: 'kata kunci (opsional)',
      genre: 'slug genre, mis. romance (default all)',
      type: 'all | series | movie',
      status: 'all | ongoing | completed',
      sort: 'popular | rating | latest | title-asc | title-desc',
      page: 'default 1',
      pageSize: '1-40, default 20',
    },
    description: 'Katalog lengkap dengan filter & paginasi',
  },
  { method: 'GET', path: '/api/v1/search', params: { q: 'kata kunci (wajib)' }, description: 'Cari judul (maks. 20 hasil)' },
  { method: 'GET', path: '/api/v1/genres', description: 'Daftar genre beserta jumlah judul' },
  { method: 'GET', path: '/api/v1/schedule', params: { day: 'Senin..Minggu (opsional)' }, description: 'Jadwal tayang per hari' },
  { method: 'GET', path: '/api/v1/rankings', params: { period: 'daily | weekly | monthly' }, description: 'Peringkat' },
  { method: 'GET', path: '/api/v1/drakor/{slug}', description: 'Detail drakor + daftar episode + judul terkait' },
  { method: 'GET', path: '/api/v1/drakor/{slug}/episodes/{episode}', description: 'Detail satu episode beserta URL video' },
];

export function GET() {
  return ok(
    {
      name: 'ZerDrakor API',
      version: API_VERSION,
      response: {
        success: '{ "success": true, "data": ..., "meta"?: ... }',
        error: '{ "success": false, "error": { "status": number, "message": string } }',
      },
      endpoints: ENDPOINTS,
    },
    { maxAge: 3600 },
  );
}

export const OPTIONS = preflight;
