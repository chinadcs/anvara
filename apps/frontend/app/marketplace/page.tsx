import { getAdSlots } from '@/lib/data/ad-slot-actions';
import { Suspense } from 'react';
import { AdSlotGrid } from './components/ad-slot-grid';

// FIXME: This page fetches all ad slots client-side. Consider:
// 1. Server-side pagination with searchParams
// 2. Filtering by category, price range, slot type
// 3. Search functionality
function AdSlotGridSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="h-40 animate-pulse rounded-lg border border-[--color-border] bg-gray-100" />
      ))}
    </div>
  );
}

export default async function MarketplacePage() {
  let adSlots;
  try {
    adSlots = await getAdSlots();
  } catch {
    return (
      <div className="rounded border border-red-200 bg-red-50 p-4 text-red-600">
        Failed to load marketplace listings. Please try again later.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Marketplace</h1>
        <p className="text-[--color-muted]">Browse available ad slots from our publishers</p>
        {/* TODO: Add search input and filter controls */}
      </div>

      <Suspense fallback={<AdSlotGridSkeleton />}>
        <AdSlotGrid adSlots={adSlots} />
      </Suspense>
    </div>
  );
}
