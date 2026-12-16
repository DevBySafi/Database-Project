import React, { Suspense } from 'react';
import StorePageClient from '@/components/store/StorePageClient';

export const instant = false;

export default function StorePage() {
  return (
    <Suspense fallback={<p className="text-slate-500">Loading shop…</p>}>
      <StorePageClient />
    </Suspense>
  );
}