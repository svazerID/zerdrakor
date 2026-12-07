import React from 'react';
import Link from 'next/link';
import { btnPrimary, btnGhost } from '@/components/page-kit';

export default function NotFound() {
  return (
    <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-20 sm:py-32">
      <p className="font-display text-[120px] sm:text-[180px] leading-[0.8] text-line-strong select-none" aria-hidden="true">
        404
      </p>
      <h1 className="font-display text-4xl sm:text-5xl text-ink mt-6">Halaman ini tidak ada.</h1>
      <p className="text-[15px] text-sub mt-3 max-w-md leading-relaxed">
        Tautannya mungkin salah ketik atau dramanya sudah tidak tersedia di sumber.
      </p>
      <div className="flex items-center gap-2.5 flex-wrap mt-8">
        <Link href="/" className={btnPrimary}>
          Ke beranda
        </Link>
        <Link href="/katalog" className={btnGhost}>
          Buka katalog
        </Link>
      </div>
    </div>
  );
}
