import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { dramaMetadata } from '@/lib/metadata';

// Layout server khusus metadata: menyuntikkan Open Graph / Twitter Card
// per-judul tanpa mengubah client page di bawahnya.
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  return dramaMetadata(slug, `/drakor/${encodeURIComponent(slug)}`);
}

export default function DrakorMetaLayout({ children }: { children: ReactNode }) {
  return children;
}
