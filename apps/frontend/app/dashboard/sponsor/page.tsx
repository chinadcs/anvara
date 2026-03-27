import { auth } from '@/auth';
import { getUserRole } from '@/lib/auth-helpers';
import { getCampaigns } from '@/lib/data/campaign-actions';
import { getPlacements } from '@/lib/data/placement-actions';
import { Megaphone } from 'lucide-react';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { CampaignList } from './components/campaign-list';
import { CreateCampaignButton } from './components/create-campaign-button';

function CampaignsSkeleton() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="skeleton" style={{ height: '200px', animationDelay: `${i * 0.08}s` }} />
      ))}
    </div>
  );
}

export default async function SponsorDashboard() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) redirect('/login');

  const roleData = await getUserRole(session.user.id);
  if (roleData.role !== 'sponsor') redirect('/');

  let campaigns;
  let placements;
  try {
    [campaigns, placements] = await Promise.all([
      getCampaigns(roleData.sponsorId!),
      getPlacements(),
    ]);
  } catch {
    return (
      <div style={{ background: 'var(--color-error-bg)', border: '1px solid #fca5a5', borderRadius: 'var(--radius-md)', padding: 'var(--space-4)', color: 'var(--color-error)', fontSize: '0.875rem' }}>
        Failed to load campaigns. Please try again later.
      </div>
    );
  }

  const activeCampaigns = campaigns.filter((c) => c.status === 'ACTIVE').length;

  return (
    <div className="animate-fade-up" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>
      <div
        style={{
          background: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-xl)',
          padding: 'var(--space-8)',
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: 'var(--space-4)',
          flexWrap: 'wrap',
          boxShadow: 'var(--shadow-sm)',
        }}
      >
        <div>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.375rem',
              background: 'var(--color-primary-light)',
              border: '1px solid var(--color-primary-muted)',
              borderRadius: 'var(--radius-full)',
              padding: '0.2rem 0.75rem',
              marginBottom: 'var(--space-3)',
            }}
          >
            <Megaphone size={11} strokeWidth={2.5} style={{ color: 'var(--color-primary)' }} />
            <span style={{ fontSize: '0.7rem', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase' as const, color: 'var(--color-primary)' }}>
              Sponsor
            </span>
          </div>
          <h1 style={{ fontFamily: 'var(--font-syne, Syne, sans-serif)', fontSize: '1.75rem', fontWeight: 800, letterSpacing: '-0.03em', color: 'var(--color-text-primary)', margin: 0 }}>
            My Campaigns
          </h1>
          <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', marginTop: 'var(--space-1)' }}>
            {campaigns.length > 0
              ? `${campaigns.length} campaign${campaigns.length !== 1 ? 's' : ''} · ${activeCampaigns} active`
              : 'Launch your first campaign to reach publishers'}
          </p>
        </div>
        <CreateCampaignButton />
      </div>

      <Suspense fallback={<CampaignsSkeleton />}>
        <CampaignList campaigns={campaigns} placements={placements} />
      </Suspense>
    </div>
  );
}
