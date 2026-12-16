'use client';

import { useSearchParams } from 'next/navigation';
import ShopHome from '@/components/store/ShopHome';

export default function StorePageClient() {
  const searchParams = useSearchParams();
  const q = searchParams.get('q') ?? '';
  return <ShopHome searchQuery={q} />;
}