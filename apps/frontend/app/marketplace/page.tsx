import { getServerSession, getUserRole } from '@/lib/auth-helpers';
import { getAdSlots } from '@/lib/data/ad-slot-actions';
import { Store } from 'lucide-react';
import { Suspense } from 'react';
import NewsletterSignup from '../components/newsletter-signup';
import { AdSlotGrid } from './components/ad-slot-grid';
import { MarketplaceFilters } from './components/marketplace-filters';
import { MarketplacePagination } from './components/marketplace-pagination';

const PAGE_SIZE = 9;

function AdSlotGridSkeleton() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: PAGE_SIZE }).map((_, i) => (
        <div
          key={i}
          className="skeleton h-45 rounded-xl"
          style={{ animationDelay: `${i * 0.07}s` }}
        />
      ))}
    </div>
  );
}

export default async function MarketplacePage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; q?: string; type?: string; available?: string }>;
}) {
  const { page: pageStr, q = '', type = '', available = '' } = await searchParams;
  const currentPage = Math.max(1, parseInt(pageStr ?? '1') || 1);

  let allSlots;
  try {
    const session = await getServerSession();
    const role = await getUserRole(session?.user.id || '');
    allSlots = await getAdSlots(role.publisherId);
  } catch {
    return (
      <div className="bg-red-50 border border-red-200 dark:bg-red-950 dark:border-red-800 rounded-xl p-6 text-red-700 dark:text-red-400 text-sm">
        Failed to load marketplace listings. Please try again later.
      </div>
    );
  }

  const qLower = q.toLowerCase();
  const adSlots = allSlots
    .filter((s) => !qLower || s.name.toLowerCase().includes(qLower) || s.description?.toLowerCase().includes(qLower))
    .filter((s) => !type || s.type === type)
    .filter((s) => available === '' || (available === 'true' ? s.isAvailable : !s.isAvailable));

  const totalItems = adSlots.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const pageSlots = adSlots.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const availableCount = allSlots.filter((s) => s.isAvailable).length;

  return (
    <div className="flex flex-col gap-8 animate-fade-up">
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 shadow-sm flex flex-col md:flex-row md:items-end justify-between gap-8 flex-wrap">
        <div>
          <div className="inline-flex items-center gap-1.5 bg-orange-100 dark:bg-orange-950 border border-orange-200 dark:border-orange-900 rounded-full px-3 py-1 mb-4">
            <Store size={11} strokeWidth={2.5} className="text-orange-600 dark:text-orange-500" />
            <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-orange-600 dark:text-orange-500">
              Marketplace
            </span>
          </div>

          <h1 className="font-display text-[1.75rem] font-extrabold tracking-[-0.03em] text-zinc-900 dark:text-white">
            Browse Ad Slots
          </h1>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            Discover premium placements from publishers across every format
          </p>
        </div>

        <div className="flex gap-8">
          <div className="text-right">
            <div className="font-display text-xl font-extrabold tracking-[-0.03em] text-zinc-900 dark:text-white">
              {totalItems}
            </div>
            <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
              {totalItems === allSlots.length ? 'total slots' : `of ${allSlots.length}`}
            </div>
          </div>

          <div className="w-px bg-zinc-200 dark:bg-zinc-800 self-stretch" />

          <div className="text-right">
            <div className="font-display text-xl font-extrabold tracking-[-0.03em] text-emerald-600 dark:text-emerald-500">
              {availableCount}
            </div>
            <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">available</div>
          </div>
        </div>
      </div>

      <MarketplaceFilters q={q} type={type} available={available} />

      <Suspense fallback={<AdSlotGridSkeleton />}>
        {adSlots.length === 0 ? (
          <div className="bg-white dark:bg-zinc-900 border-2 border-dashed border-zinc-300 dark:border-zinc-700 rounded-3xl p-16 text-center">
            <p className="text-zinc-500 dark:text-zinc-400 text-sm">
              No ad slots match your filters.
            </p>
          </div>
        ) : (
          <AdSlotGrid adSlots={pageSlots} />
        )}
      </Suspense>

      <NewsletterSignup />

      <MarketplacePagination
        page={safePage}
        totalPages={totalPages}
        totalItems={totalItems}
        pageSize={PAGE_SIZE}
      />
    </div>
  );
}