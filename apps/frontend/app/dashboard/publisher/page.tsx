import { auth } from '@/auth';
import { getUserRole } from '@/lib/auth-helpers';
import { getAdSlotsFromPublisher } from '@/lib/data/ad-slot-actions';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { AdSlotList } from './components/ad-slot-list';

function AdSlotsSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="h-32 animate-pulse rounded-lg border border-[--color-border] bg-[--color-border]"
        />
      ))}
    </div>
  );
}

export default async function PublisherDashboard() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect('/login');
  }

  const roleData = await getUserRole(session.user.id);

  if (roleData.role !== 'publisher') {
    redirect('/');
  }

  let adSlots;
  try {
    adSlots = await getAdSlotsFromPublisher(roleData.publisherId!);
  } catch {
    return (
      <div className="rounded border border-red-200 bg-red-50 p-4 text-red-600">
        Failed to load ad slots. Please try again later.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">My Ad Slots</h1>
      </div>

      <Suspense fallback={<AdSlotsSkeleton />}>
        <AdSlotList adSlots={adSlots} />
      </Suspense>
    </div>
  );
}
