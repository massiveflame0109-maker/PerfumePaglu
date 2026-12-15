import { Suspense } from 'react';
import { ShopCatalogueClient } from '@/components/ShopCatalogueClient';

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-surface" />}>
      <ShopCatalogueClient />
    </Suspense>
  );
}
