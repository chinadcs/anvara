import { auth } from '@/auth';
import { getUserRole } from '@/lib/auth-helpers';
import { getCampaigns } from '@/lib/data/campaign-actions';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { CampaignList } from './components/campaign-list';

function CampaignsSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="h-40 animate-pulse rounded-lg border border-[--color-border] bg-[--color-border]"
        />
      ))}
    </div>
  );
}

export default async function SponsorDashboard() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect('/login');
  }

  const roleData = await getUserRole(session.user.id);

  if (roleData.role !== 'sponsor') {
    redirect('/');
  }

  let campaigns;
  try {
    campaigns = await getCampaigns(roleData.sponsorId!);
  } catch {
    return (
      <div className="rounded border border-red-200 bg-red-50 p-4 text-red-600">
        Failed to load campaigns. Please try again later.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">My Campaigns</h1>
      </div>

      <Suspense fallback={<CampaignsSkeleton />}>
        <CampaignList campaigns={campaigns} />
      </Suspense>
    </div>
  );
}
