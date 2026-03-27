import { auth } from '@/auth';
import { getUserRole } from '@/lib/auth-helpers';
import { getAdSlotsFromPublisher } from '@/lib/data/ad-slot-actions';
import { getPlacements } from '@/lib/data/placement-actions';
import { LayoutGrid } from 'lucide-react';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { AdSlotList } from './components/ad-slot-list';
import { CreateAdSlotButton } from './components/create-ad-slot-button';

function AdSlotsSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <div
          key={i}
          className="skeleton h-45 rounded-3xl"
          style={{ animationDelay: `${i * 0.08}s` }}
        />
      ))}
    </div>
  );
}

export default async function PublisherDashboard() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) redirect('/login');

  const roleData = await getUserRole(session.user.id);
  if (roleData.role !== 'publisher') redirect('/');

  let adSlots;
  let placements;
  try {
    [adSlots, placements] = await Promise.all([
      getAdSlotsFromPublisher(roleData.publisherId!),
      getPlacements(),
    ]);
  } catch {
    return (
      <div className="bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-2xl p-6 text-red-700 dark:text-red-400 text-sm">
        Failed to load ad slots. Please try again later.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8 animate-fade-up">
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 shadow-sm flex flex-col md:flex-row md:items-start md:justify-between gap-8 flex-wrap">
        <div>
          <div className="inline-flex items-center gap-1.5 bg-orange-100 dark:bg-orange-950 border border-orange-200 dark:border-orange-900 rounded-full px-3 py-1 mb-4">
            <LayoutGrid size={11} strokeWidth={2.5} className="text-orange-600 dark:text-orange-500" />
            <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-orange-600 dark:text-orange-500">
              Publisher
            </span>
          </div>

          <h1 className="font-display text-[1.75rem] font-extrabold tracking-[-0.03em] text-zinc-900 dark:text-white">
            My Ad Slots
          </h1>

          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            {adSlots.length > 0
              ? `${adSlots.length} slot${adSlots.length !== 1 ? 's' : ''} — manage your inventory`
              : 'Create your first slot to start earning'}
          </p>
        </div>

        <CreateAdSlotButton />
      </div>

      <Suspense fallback={<AdSlotsSkeleton />}>
        <AdSlotList adSlots={adSlots} placements={placements} />
      </Suspense>
    </div>
  );
}