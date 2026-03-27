import { auth } from '@/auth';
import { getUserRole } from '@/lib/auth-helpers';
import { getAdSlotsFromPublisher } from '@/lib/data/ad-slot-actions';
import { getCampaigns } from '@/lib/data/campaign-actions';
import { getPublisherPlacements, getPublisherStats, getSponsorStats } from '@/lib/data/dashboard-actions';
import type { AdSlot, Campaign, Placement, PublisherStats, SponsorStats } from '@/lib/types';
import {
  Activity,
  ArrowRight,
  BarChart2,
  ChevronRight,
  Clock,
  DollarSign,
  Globe,
  Layout,
  LayoutGrid,
  Megaphone,
  Plus,
  Search,
  Shield,
  TrendingUp,
  Users,
  Zap,
} from 'lucide-react';
import { headers } from 'next/headers';
import Link from 'next/link';
import MarketplaceIllustration from './components/illustration';


export default async function Home() {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session?.user) {
    return <MarketingPage />;
  }

  const roleData = await getUserRole(session.user.id);
  const firstName = session.user.name?.split(' ')[0] ?? 'there';

  if (roleData.role === 'publisher' && roleData.publisherId) {
    const [adSlots, stats, placements] = await Promise.all([
      getAdSlotsFromPublisher(roleData.publisherId).catch(() => [] as AdSlot[]),
      getPublisherStats().catch(() => null),
      getPublisherPlacements().catch(() => [] as Placement[]),
    ]);
    return <PublisherHome name={firstName} adSlots={adSlots} stats={stats} placements={placements} />;
  }

  if (roleData.role === 'sponsor' && roleData.sponsorId) {
    const [campaigns, stats] = await Promise.all([
      getCampaigns(roleData.sponsorId).catch(() => [] as Campaign[]),
      getSponsorStats().catch(() => null),
    ]);
    return <SponsorHome name={firstName} campaigns={campaigns} stats={stats} />;
  }

  return <MarketingPage />;
}


function PublisherHome({ name, adSlots, stats, placements }: { name: string; adSlots: AdSlot[]; stats: PublisherStats | null; placements: Placement[] }) {
  const available = adSlots.filter((s) => s.isAvailable).length;
  const booked = adSlots.length - available;
  const recent = adSlots.slice(0, 3);

  return (
    <div className="animate-fade-up flex flex-col gap-5">
      <div className="bg-white border border-border rounded-xl p-8 flex items-start justify-between gap-4 flex-wrap shadow-sm relative overflow-hidden">
        <div
          aria-hidden
          className="absolute top-[-40px] right-[-40px] w-50 h-50 rounded-full bg-[radial-gradient(circle,rgba(34,197,94,0.08)_0%,transparent_70%)] pointer-events-none"
        />
        <div className="relative">
          <div className="inline-flex items-center gap-1.5 bg-green-50 border border-green-200 rounded-full px-3 py-[0.2rem] mb-3">
            <LayoutGrid size={11} strokeWidth={2.5} className="text-green-600" aria-hidden="true" />
            <span className="text-[0.7rem] font-bold tracking-[0.08em] uppercase text-green-600">
              Publisher
            </span>
          </div>
          <h1 className="font-display text-[clamp(1.5rem,3vw,2rem)] font-extrabold tracking-[-0.035em] text-text-primary m-0">
            Welcome back, {name}
          </h1>
          <p className="text-[0.9rem] text-text-secondary mt-1 leading-[1.6]">
            {adSlots.length === 0
              ? 'Create your first ad slot to start earning from your audience.'
              : `You have ${adSlots.length} slot${adSlots.length !== 1 ? 's' : ''} — ${available} available, ${booked} booked.`}
          </p>
        </div>
        <Link href="/dashboard/publisher" className="btn-primary no-underline text-sm">
          My Dashboard
          <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
        </Link>
      </div>

      {adSlots.length > 0 && (
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Total Slots', value: adSlots.length, colorClass: 'text-text-primary' },
            { label: 'Available', value: available, colorClass: 'text-green-600' },
            { label: 'Booked', value: booked, colorClass: 'text-primary' },
          ].map(({ label, value, colorClass }) => (
            <div
              key={label}
              className="bg-white border border-border rounded-lg p-5 text-center shadow-sm"
            >
              <div
                className={`font-display text-2xl font-extrabold tracking-[-0.04em] leading-none mb-[0.35rem] ${colorClass}`}
              >
                {value}
              </div>
              <div className="text-[0.78rem] text-text-secondary font-medium">{label}</div>
            </div>
          ))}
        </div>
      )}

      {stats && (
        <div className="bg-white border border-border rounded-xl overflow-hidden shadow-sm">
          <div className="px-6 py-4 border-b border-border">
            <h2 className="font-display text-[0.95rem] font-bold tracking-[-0.02em] text-text-primary m-0">
              Performance
            </h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 divide-x divide-y sm:divide-y-0 divide-border">
            {[
              {
                label: 'Total Revenue',
                value: `$${Number(stats.totalRevenue).toLocaleString()}`,
                colorClass: 'text-green-600',
              },
              {
                label: 'Impressions',
                value: stats.totalImpressions.toLocaleString(),
                colorClass: 'text-text-primary',
              },
              {
                label: 'Clicks',
                value: stats.totalClicks.toLocaleString(),
                colorClass: 'text-primary',
              },
              {
                label: 'Avg CPM',
                value: `$${stats.meanCpm}`,
                colorClass: 'text-info',
              },
            ].map(({ label, value, colorClass }) => (
              <div key={label} className="p-5 text-center">
                <div
                  className={`font-display text-xl font-extrabold tracking-[-0.04em] leading-none mb-[0.35rem] ${colorClass}`}
                >
                  {value}
                </div>
                <div className="text-[0.78rem] text-text-secondary font-medium">{label}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {adSlots.length > 0 && (
          <div className="bg-white border border-border rounded-xl p-6 shadow-sm">
            <h2 className="font-display text-[0.95rem] font-bold tracking-[-0.02em] text-text-primary mb-5 m-0">
              Slot Availability
            </h2>
            <div className="flex items-center gap-6 mt-4">
              <div className="relative shrink-0">
                <DonutChart
                  segments={[
                    { value: available, color: '#16a34a' },
                    { value: booked, color: 'var(--color-primary)' },
                  ]}
                />
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="font-display text-lg font-extrabold text-text-primary leading-none">
                    {adSlots.length}
                  </span>
                  <span className="text-[0.62rem] text-text-tertiary font-medium mt-0.5">total</span>
                </div>
              </div>
              <div className="flex flex-col gap-3 flex-1">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: '#16a34a' }} />
                  <span className="text-[0.8rem] text-text-secondary flex-1">Available</span>
                  <span className="font-semibold text-[0.85rem] text-text-primary">{available}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: 'var(--color-primary)' }} />
                  <span className="text-[0.8rem] text-text-secondary flex-1">Booked</span>
                  <span className="font-semibold text-[0.85rem] text-text-primary">{booked}</span>
                </div>
                <div className="pt-2 border-t border-border">
                  <div className="text-[0.72rem] text-text-tertiary font-medium">Utilization</div>
                  <div className="font-display text-[1rem] font-bold text-primary">
                    {adSlots.length > 0 ? Math.round((booked / adSlots.length) * 100) : 0}%
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {stats && stats.totalImpressions > 0 && (
          <div className="bg-white border border-border rounded-xl p-6 shadow-sm">
            <h2 className="font-display text-[0.95rem] font-bold tracking-[-0.02em] text-text-primary m-0 mb-5">
              Conversion Funnel
            </h2>
            <div className="flex flex-col gap-4 mt-4">
              <FunnelBar label="Impressions" value={stats.totalImpressions} max={stats.totalImpressions} color="#16a34a" />
              <FunnelBar label="Clicks" value={stats.totalClicks} max={stats.totalImpressions} color="var(--color-primary)" />
              <FunnelBar label="Conversions" value={stats.totalConversions} max={stats.totalImpressions} color="var(--color-info)" />
            </div>
            <div className="mt-5 pt-4 border-t border-border grid grid-cols-2 gap-3">
              <div>
                <div className="text-[0.72rem] text-text-tertiary font-medium">CTR</div>
                <div className="font-display text-[1rem] font-bold text-text-primary">
                  {stats.totalImpressions > 0 ? ((stats.totalClicks / stats.totalImpressions) * 100).toFixed(2) : '0.00'}%
                </div>
              </div>
              <div>
                <div className="text-[0.72rem] text-text-tertiary font-medium">Conv. Rate</div>
                <div className="font-display text-[1rem] font-bold text-text-primary">
                  {stats.totalClicks > 0 ? ((stats.totalConversions / stats.totalClicks) * 100).toFixed(2) : '0.00'}%
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          {
            icon: LayoutGrid,
            label: 'My Ad Slots',
            desc: 'Manage your inventory and track performance.',
            href: '/dashboard/publisher',
            accentClass: 'text-green-600',
            bgClass: 'bg-green-50',
          },
          {
            icon: Plus,
            label: 'New Ad Slot',
            desc: 'List a new slot and set your own rates.',
            href: '/dashboard/publisher',
            accentClass: 'text-primary',
            bgClass: 'bg-primary-light',
          },
          {
            icon: Search,
            label: 'Marketplace',
            desc: 'Browse what sponsors are actively looking for.',
            href: '/marketplace',
            accentClass: 'text-info',
            bgClass: 'bg-info-bg',
          },
        ].map(({ icon: Icon, label, desc, href, accentClass, bgClass }) => (
          <Link key={label} href={href} className="flowen-card no-underline">
            <div className="p-6 flex flex-col gap-3">
              <div
                className={`w-10 h-10 rounded-md ${bgClass} ${accentClass} flex items-center justify-center shrink-0`}
              >
                <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
              </div>
              <div>
                <div className="font-display text-[0.95rem] font-bold tracking-[-0.02em] text-text-primary mb-[0.3rem]">
                  {label}
                </div>
                <p className="text-[0.82rem] text-text-secondary leading-[1.6] m-0">{desc}</p>
              </div>
              <div
                className={`flex items-center gap-1 ${accentClass} text-[0.78rem] font-semibold mt-auto`}
              >
                Go <ChevronRight size={12} strokeWidth={2.5} aria-hidden="true" />
              </div>
            </div>
          </Link>
        ))}
      </div>

      {adSlots.length === 0 ? (
        <div className="bg-white border-[1.5px] border-dashed border-border-dashed rounded-xl p-16 text-center">
          <div className="w-12 h-12 rounded-md bg-green-50 flex items-center justify-center text-green-600 mx-auto mb-4">
            <LayoutGrid size={22} strokeWidth={1.75} aria-hidden="true" />
          </div>
          <h2 className="font-display text-[1.1rem] font-bold tracking-[-0.02em] text-text-primary m-0 mb-2">
            No ad slots yet
          </h2>
          <p className="text-sm text-text-secondary leading-[1.65] m-0 mb-6 max-w-[340px] mx-auto">
            Create your first ad slot to start connecting with sponsors and earning from your
            audience.
          </p>
          <Link href="/dashboard/publisher" className="btn-primary no-underline text-sm">
            Create my first slot
            <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <div className="bg-white border border-border rounded-xl overflow-hidden shadow-sm">
          <div className="px-6 py-5 border-b border-border flex items-center justify-between">
            <h2 className="font-display text-[0.95rem] font-bold tracking-[-0.02em] text-text-primary m-0">
              Recent Slots
            </h2>
            <Link
              href="/dashboard/publisher"
              className="text-[0.78rem] font-semibold text-primary no-underline inline-flex items-center gap-1"
            >
              View all <ChevronRight size={12} strokeWidth={2.5} aria-hidden="true" />
            </Link>
          </div>
          <div>
            {recent.map((slot, i) => (
              <div
                key={slot.id}
                className={`flex items-center justify-between px-6 py-4 gap-4 ${i < recent.length - 1 ? 'border-b border-border' : ''}`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-sm bg-green-50 shrink-0 flex items-center justify-center text-green-600">
                    <LayoutGrid size={14} strokeWidth={1.75} aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-text-primary truncate">
                      {slot.name}
                    </div>
                    <div className="text-xs text-text-tertiary uppercase tracking-wide font-medium">
                      {slot.type}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-sm font-semibold text-text-secondary">
                    ${slot.basePrice.toLocaleString()}
                  </span>
                  <span
                    className="flowen-badge"
                    style={{
                      background: slot.isAvailable ? '#f0fdf4' : 'var(--color-primary-light)',
                      color: slot.isAvailable ? '#16a34a' : 'var(--color-primary)',
                    }}
                  >
                    {slot.isAvailable ? 'Available' : 'Booked'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {placements.length > 0 && (() => {
        const recentPlacements = placements.slice(0, 5);
        const placementStatusStyle: Record<string, { bg: string; color: string; label: string }> = {
          PENDING: { bg: 'var(--color-warning-bg)', color: 'var(--color-warning)', label: 'Pending' },
          ACTIVE: { bg: '#f0fdf4', color: '#16a34a', label: 'Active' },
          COMPLETED: { bg: 'var(--color-border)', color: 'var(--color-text-secondary)', label: 'Completed' },
        };
        return (
          <div className="bg-white border border-border rounded-xl overflow-hidden shadow-sm">
            <div className="px-6 py-5 border-b border-border flex items-center justify-between">
              <h2 className="font-display text-[0.95rem] font-bold tracking-[-0.02em] text-text-primary m-0">
                Recent Placements
              </h2>
              <Link
                href="/dashboard/publisher"
                className="text-[0.78rem] font-semibold text-primary no-underline inline-flex items-center gap-1"
              >
                View all <ChevronRight size={12} strokeWidth={2.5} aria-hidden="true" />
              </Link>
            </div>
            <div>
              {recentPlacements.map((placement, i) => {
                const st = placementStatusStyle[placement.status] ?? placementStatusStyle.PENDING;
                return (
                  <div
                    key={placement.id}
                    className={`flex items-center justify-between px-6 py-4 gap-4 ${i < recentPlacements.length - 1 ? 'border-b border-border' : ''}`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-sm bg-info-bg shrink-0 flex items-center justify-center text-info">
                        <Activity size={14} strokeWidth={1.75} aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-text-primary truncate">
                          {placement.campaign?.name ?? 'Unknown Campaign'}
                        </div>
                        <div className="text-xs text-text-tertiary font-medium">
                          {placement.adSlot?.name ?? 'Unknown Slot'}
                          {placement.adSlot?.type ? ` · ${placement.adSlot.type}` : ''}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-right hidden sm:block">
                        <div className="text-sm font-semibold text-text-secondary">
                          ${Number(placement.agreedPrice).toLocaleString()}
                        </div>
                        <div className="text-xs text-text-tertiary">
                          {placement.impressions.toLocaleString()} imp · {placement.clicks.toLocaleString()} clk
                        </div>
                      </div>
                      <span className="flowen-badge shrink-0" style={{ background: st.bg, color: st.color }}>
                        {st.label}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })()}
    </div>
  );
}


function SponsorHome({ name, campaigns, stats }: { name: string; campaigns: Campaign[]; stats: SponsorStats | null }) {
  const active = campaigns.filter((c) => c.status === 'ACTIVE').length;
  const draft = campaigns.filter((c) => c.status === 'DRAFT').length;
  const recent = campaigns.slice(0, 3);

  const statusStyle: Record<Campaign['status'], { bg: string; color: string; label: string }> = {
    ACTIVE: { bg: '#f0fdf4', color: '#16a34a', label: 'Active' },
    DRAFT: { bg: 'var(--color-info-bg)', color: 'var(--color-info)', label: 'Draft' },
    PAUSED: { bg: 'var(--color-warning-bg)', color: 'var(--color-warning)', label: 'Paused' },
    COMPLETED: {
      bg: 'var(--color-border)',
      color: 'var(--color-text-secondary)',
      label: 'Completed',
    },
    APPROVED: {
      bg: 'var(--color-primary-light)',
      color: 'var(--color-primary)',
      label: 'Approved',
    },
  };

  return (
    <div className="animate-fade-up flex flex-col gap-5">
      <div className="bg-white border border-border rounded-xl p-8 flex items-start justify-between gap-4 flex-wrap shadow-sm relative overflow-hidden">
        <div
          aria-hidden
          className="absolute top-[-40px] right-[-40px] w-[200px] h-[200px] rounded-full bg-[radial-gradient(circle,rgba(241,90,36,0.1)_0%,transparent_70%)] pointer-events-none"
        />
        <div className="relative">
          <div className="inline-flex items-center gap-1.5 bg-primary-light border border-primary-muted rounded-full px-3 py-[0.2rem] mb-3">
            <Megaphone size={11} strokeWidth={2.5} className="text-primary" aria-hidden="true" />
            <span className="text-[0.7rem] font-bold tracking-[0.08em] uppercase text-primary">
              Sponsor
            </span>
          </div>
          <h1 className="font-display text-[clamp(1.5rem,3vw,2rem)] font-extrabold tracking-[-0.035em] text-text-primary m-0">
            Welcome back, {name}
          </h1>
          <p className="text-[0.9rem] text-text-secondary mt-1 leading-[1.6]">
            {campaigns.length === 0
              ? 'Browse the marketplace to find your first publisher partnership.'
              : `${campaigns.length} campaign${campaigns.length !== 1 ? 's' : ''} — ${active} active, ${draft} in draft.`}
          </p>
        </div>
        <Link href="/marketplace" className="btn-primary no-underline text-sm">
          Browse Marketplace
          <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
        </Link>
      </div>

      {campaigns.length > 0 && (
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Total Campaigns', value: campaigns.length, colorClass: 'text-text-primary' },
            { label: 'Active', value: active, colorClass: 'text-primary' },
            { label: 'In Draft', value: draft, colorClass: 'text-info' },
          ].map(({ label, value, colorClass }) => (
            <div
              key={label}
              className="bg-white border border-border rounded-lg p-5 text-center shadow-sm"
            >
              <div
                className={`font-display text-2xl font-extrabold tracking-[-0.04em] leading-none mb-[0.35rem] ${colorClass}`}
              >
                {value}
              </div>
              <div className="text-[0.78rem] text-text-secondary font-medium">{label}</div>
            </div>
          ))}
        </div>
      )}

      {stats && (
        <div className="bg-white border border-border rounded-xl overflow-hidden shadow-sm">
          <div className="px-6 py-4 border-b border-border">
            <h2 className="font-display text-[0.95rem] font-bold tracking-[-0.02em] text-text-primary m-0">
              Performance
            </h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 divide-x divide-y sm:divide-y-0 divide-border">
            {[
              {
                label: 'Total Spent',
                value: `$${Number(stats.totalSpent).toLocaleString()}`,
                colorClass: 'text-primary',
              },
              {
                label: 'Remaining Budget',
                value: `$${Number(stats.remainingBudget).toLocaleString()}`,
                colorClass: 'text-green-600',
              },
              {
                label: 'Impressions',
                value: stats.totalImpressions.toLocaleString(),
                colorClass: 'text-text-primary',
              },
              {
                label: 'Clicks',
                value: stats.totalClicks.toLocaleString(),
                colorClass: 'text-info',
              },
            ].map(({ label, value, colorClass }) => (
              <div key={label} className="p-5 text-center">
                <div
                  className={`font-display text-xl font-extrabold tracking-[-0.04em] leading-none mb-[0.35rem] ${colorClass}`}
                >
                  {value}
                </div>
                <div className="text-[0.78rem] text-text-secondary font-medium">{label}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-white border border-border rounded-xl p-6 shadow-sm">
            <h2 className="font-display text-[0.95rem] font-bold tracking-[-0.02em] text-text-primary m-0 mb-5">
              Budget Utilization
            </h2>
            <div className="flex items-center gap-6 mt-4">
              <div className="relative shrink-0">
                <DonutChart
                  segments={[
                    { value: Number(stats.totalSpent), color: 'var(--color-primary)' },
                    { value: Number(stats.remainingBudget), color: '#16a34a' },
                  ]}
                />
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="font-display text-[0.85rem] font-extrabold text-text-primary leading-none">
                    {stats.totalSpent + stats.remainingBudget > 0
                      ? Math.round((Number(stats.totalSpent) / (Number(stats.totalSpent) + Number(stats.remainingBudget))) * 100)
                      : 0}%
                  </span>
                  <span className="text-[0.6rem] text-text-tertiary font-medium mt-0.5">spent</span>
                </div>
              </div>
              <div className="flex flex-col gap-3 flex-1">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: 'var(--color-primary)' }} />
                  <span className="text-[0.8rem] text-text-secondary flex-1">Spent</span>
                  <span className="font-semibold text-[0.85rem] text-text-primary">${Number(stats.totalSpent).toLocaleString()}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: '#16a34a' }} />
                  <span className="text-[0.8rem] text-text-secondary flex-1">Remaining</span>
                  <span className="font-semibold text-[0.85rem] text-text-primary">${Number(stats.remainingBudget).toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>

          {stats.totalImpressions > 0 && (
            <div className="bg-white border border-border rounded-xl p-6 shadow-sm">
              <h2 className="font-display text-[0.95rem] font-bold tracking-[-0.02em] text-text-primary m-0 mb-5">
                Conversion Funnel
              </h2>
              <div className="flex flex-col gap-4 mt-4">
                <FunnelBar label="Impressions" value={stats.totalImpressions} max={stats.totalImpressions} color="var(--color-primary)" />
                <FunnelBar label="Clicks" value={stats.totalClicks} max={stats.totalImpressions} color="var(--color-info)" />
                <FunnelBar label="Conversions" value={stats.totalConversions} max={stats.totalImpressions} color="#16a34a" />
              </div>
              <div className="mt-5 pt-4 border-t border-border grid grid-cols-2 gap-3">
                <div>
                  <div className="text-[0.72rem] text-text-tertiary font-medium">CTR</div>
                  <div className="font-display text-[1rem] font-bold text-text-primary">
                    {stats.totalImpressions > 0 ? ((stats.totalClicks / stats.totalImpressions) * 100).toFixed(2) : '0.00'}%
                  </div>
                </div>
                <div>
                  <div className="text-[0.72rem] text-text-tertiary font-medium">Conv. Rate</div>
                  <div className="font-display text-[1rem] font-bold text-text-primary">
                    {stats.totalClicks > 0 ? ((stats.totalConversions / stats.totalClicks) * 100).toFixed(2) : '0.00'}%
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          {
            icon: Search,
            label: 'Browse Marketplace',
            desc: 'Discover publishers that match your target audience.',
            href: '/marketplace',
            accentClass: 'text-primary',
            bgClass: 'bg-primary-light',
          },
          {
            icon: Megaphone,
            label: 'My Campaigns',
            desc: 'Track performance and manage your active campaigns.',
            href: '/dashboard/sponsor',
            accentClass: 'text-info',
            bgClass: 'bg-info-bg',
          },
          {
            icon: Plus,
            label: 'New Campaign',
            desc: 'Set a budget and start reaching engaged audiences.',
            href: '/dashboard/sponsor',
            accentClass: 'text-green-600',
            bgClass: 'bg-green-50',
          },
        ].map(({ icon: Icon, label, desc, href, accentClass, bgClass }) => (
          <Link key={label} href={href} className="flowen-card no-underline">
            <div className="p-6 flex flex-col gap-3">
              <div
                className={`w-10 h-10 rounded-md ${bgClass} ${accentClass} flex items-center justify-center shrink-0`}
              >
                <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
              </div>
              <div>
                <div className="font-display text-[0.95rem] font-bold tracking-[-0.02em] text-text-primary mb-[0.3rem]">
                  {label}
                </div>
                <p className="text-[0.82rem] text-text-secondary leading-[1.6] m-0">{desc}</p>
              </div>
              <div
                className={`flex items-center gap-1 ${accentClass} text-[0.78rem] font-semibold mt-auto`}
              >
                Go <ChevronRight size={12} strokeWidth={2.5} aria-hidden="true" />
              </div>
            </div>
          </Link>
        ))}
      </div>

      {campaigns.length === 0 ? (
        <div className="bg-white border-[1.5px] border-dashed border-border-dashed rounded-xl p-16 text-center">
          <div className="w-12 h-12 rounded-md bg-primary-light flex items-center justify-center text-primary mx-auto mb-4">
            <Megaphone size={22} strokeWidth={1.75} aria-hidden="true" />
          </div>
          <h2 className="font-display text-[1.1rem] font-bold tracking-[-0.02em] text-text-primary m-0 mb-2">
            No campaigns yet
          </h2>
          <p className="text-sm text-text-secondary leading-[1.65] m-0 mb-6 max-w-[340px] mx-auto">
            Browse the marketplace to find publishers that match your audience, then launch your
            first campaign.
          </p>
          <Link href="/marketplace" className="btn-primary no-underline text-sm">
            Browse Marketplace
            <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <div className="bg-white border border-border rounded-xl overflow-hidden shadow-sm">
          <div className="px-6 py-5 border-b border-border flex items-center justify-between">
            <h2 className="font-display text-[0.95rem] font-bold tracking-[-0.02em] text-text-primary m-0">
              Recent Campaigns
            </h2>
            <Link
              href="/dashboard/sponsor"
              className="text-[0.78rem] font-semibold text-primary no-underline inline-flex items-center gap-1"
            >
              View all <ChevronRight size={12} strokeWidth={2.5} aria-hidden="true" />
            </Link>
          </div>
          <div>
            {recent.map((campaign, i) => {
              const st = statusStyle[campaign.status];
              return (
                <div
                  key={campaign.id}
                  className={`flex items-center justify-between px-6 py-4 gap-4 ${i < recent.length - 1 ? 'border-b border-border' : ''}`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-sm bg-primary-light shrink-0 flex items-center justify-center text-primary">
                      <Megaphone size={14} strokeWidth={1.75} aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-text-primary truncate">
                        {campaign.name}
                      </div>
                      <div className="text-xs text-text-tertiary font-medium">
                        Budget: ${campaign.budget.toLocaleString()}
                      </div>
                    </div>
                  </div>
                  <span
                    className="flowen-badge shrink-0"
                    style={{ background: st.bg, color: st.color }}
                  >
                    {st.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}


const marketingStats = [
  { value: '500+', label: 'Publishers' },
  { value: '10,000+', label: 'Placements' },
  { value: '$2M+', label: 'Paid Out' },
  { value: '98%', label: 'Satisfaction' },
];

const publisherBenefits = [
  {
    Icon: DollarSign,
    title: 'Set Your Own Rates',
    desc: 'Define your pricing, availability, and audience demographics. No middleman dictating your value.',
  },
  {
    Icon: Globe,
    title: 'Any Format, Any Niche',
    desc: 'List display ads, newsletter sponsorships, podcast spots, or video integrations — all in one place.',
  },
  {
    Icon: BarChart2,
    title: 'Real-Time Analytics',
    desc: 'Track impressions, clicks, and revenue from a unified dashboard built for serious publishers.',
  },
  {
    Icon: Shield,
    title: 'Quality Sponsors Only',
    desc: 'Every sponsor is vetted. No spam, no irrelevant brands — only partners that match your audience.',
  },
];

const sponsorBenefits = [
  {
    Icon: Users,
    title: 'Precise Audience Targeting',
    desc: 'Filter by niche, format, audience size, and engagement rate to find exactly the right publishers.',
  },
  {
    Icon: Layout,
    title: 'All Formats in One Place',
    desc: 'Run campaigns across newsletters, podcasts, blogs, and video channels from a single dashboard.',
  },
  {
    Icon: TrendingUp,
    title: 'Transparent Performance',
    desc: 'See exactly where your budget goes. Live reporting, no hidden fees, clear ROI at every step.',
  },
  {
    Icon: Clock,
    title: 'Launch in Minutes',
    desc: 'Create a campaign, set your budget, and start reaching engaged audiences today — no agency needed.',
  },
];

const steps = [
  {
    number: '01',
    title: 'Create Your Profile',
    desc: 'Sign up as a publisher or sponsor in under two minutes. Define your audience, niche, and goals to get matched with the right partners from day one.',
  },
  {
    number: '02',
    title: 'Browse & Connect',
    desc: 'Publishers list ad slots with transparent pricing. Sponsors book directly — no cold outreach, no negotiation delays, no intermediaries.',
  },
  {
    number: '03',
    title: 'Publish & Get Paid',
    desc: 'Run your campaign, track results in real time, and get paid automatically. Sponsors see the ROI, publishers grow their revenue.',
  },
];

function DonutChart({
  segments,
  size = 110,
  thickness = 22,
}: {
  segments: { value: number; color: string }[];
  size?: number;
  thickness?: number;
}) {
  const r = (size - thickness) / 2;
  const cx = size / 2;
  const cy = size / 2;
  const circumference = 2 * Math.PI * r;
  const total = segments.reduce((s, seg) => s + seg.value, 0);
  let offset = 0;
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      style={{ transform: 'rotate(-90deg)' }}
    >
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="none"
        stroke="var(--color-border)"
        strokeWidth={thickness}
      />
      {total > 0 &&
        segments.map((seg, i) => {
          const dash = (seg.value / total) * circumference;
          const el = (
            <circle
              key={i}
              cx={cx}
              cy={cy}
              r={r}
              fill="none"
              stroke={seg.color}
              strokeWidth={thickness}
              strokeDasharray={`${dash} ${circumference - dash}`}
              strokeDashoffset={-offset}
            />
          );
          offset += dash;
          return el;
        })}
    </svg>
  );
}

function FunnelBar({
  label,
  value,
  max,
  color,
}: {
  label: string;
  value: number;
  max: number;
  color: string;
}) {
  const pct = max === 0 ? 0 : Math.min((value / max) * 100, 100);
  return (
    <div className="flex items-center gap-3">
      <div className="text-[0.72rem] text-text-secondary font-medium w-[5.5rem] shrink-0 text-right">
        {label}
      </div>
      <div className="flex-1 h-[6px] rounded-full bg-border overflow-hidden">
        <div
          className="h-full rounded-full transition-all"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
      <div className="text-[0.75rem] font-semibold text-text-primary w-16 shrink-0">
        {value.toLocaleString()}
      </div>
    </div>
  );
}

function MarketingPage() {
  return (
    <>
      <div id="main-content" className="lp-wrapper">
        <section aria-label="Hero" className="lp-hero">
          <div className="lp-hero-gradient" aria-hidden="true" />
          <div className="lp-hero-grid-texture" aria-hidden="true" />
          <div className="lp-hero-inner">
            <div className="lp-hero-copy">
              <div className="lp-hero-badge animate-fade-up">
                <Zap size={11} strokeWidth={2.5} aria-hidden="true" />
                <span>Sponsorship Marketplace</span>
              </div>
              <h1 className="lp-hero-h1 animate-fade-up delay-100">
                Where great content
                <br />
                <span className="lp-accent">meets its audience.</span>
              </h1>
              <p className="lp-hero-sub animate-fade-up delay-200">
                <strong>Publishers</strong> — monetize your audience with sponsors who care about
                your niche.
              </p>
              <p
                className="lp-hero-sub animate-fade-up delay-200"
                style={{ marginBottom: 'var(--space-8)' }}
              >
                <strong>Sponsors</strong> — reach engaged audiences through trusted content
                creators.
              </p>
              <div className="lp-hero-actions animate-fade-up delay-300">
                <Link href="/login" className="lp-btn-primary">
                  Get Started Free
                  <ArrowRight size={15} strokeWidth={2} aria-hidden="true" />
                </Link>
                <Link href="/marketplace" className="lp-btn-ghost-dark">
                  Browse Marketplace
                  <ChevronRight size={15} strokeWidth={2} aria-hidden="true" />
                </Link>
              </div>
            </div>
            <div className="lp-hero-visual animate-fade-in delay-400" aria-hidden="true">
              <MarketplaceIllustration />
            </div>
          </div>
        </section>

        <section
          aria-label="Platform statistics"
          className="bg-white border border-border rounded-xl py-5 px-8 flex items-center gap-6"
        >
          <div
            className="hidden max-[520px]:hidden md:block flex-1 h-px bg-border"
            aria-hidden="true"
          />

          <div className="flex w-full justify-center max-[520px]:justify-around gap-4 text-center">
            {marketingStats.map(({ value, label }) => (
              <div key={label} className="flex flex-col gap-0.5 py-2">
                <span className="font-display text-[clamp(1.4rem,2.4vw,1.9rem)] font-extrabold text-primary tracking-[-0.04em] leading-none">
                  {value}
                </span>
                <span className="text-[0.78rem] text-text-secondary font-medium tracking-[0.03em]">
                  {label}
                </span>
              </div>
            ))}
          </div>

          <div
            className="hidden max-[520px]:hidden md:block flex-1 h-px bg-border"
            aria-hidden="true"
          />
        </section>

        <section aria-labelledby="features-heading" className="lp-section">
          <header className="lp-section-header">
            <h2 id="features-heading" className="lp-section-h2">
              Built for both sides of the deal
            </h2>
            <p className="lp-section-sub">
              Whether you&apos;re growing revenue or building reach, Anvara gives you the tools to
              do it without friction.
            </p>
          </header>
          <div className="lp-features-grid">
            <div>
              <div className="lp-col-badge lp-col-badge--publisher">
                <div className="lp-col-badge-dot lp-col-badge-dot--publisher" />
                <span>For Publishers</span>
              </div>
              <div className="lp-benefit-list">
                {publisherBenefits.map(({ Icon, title, desc }) => (
                  <article key={title} className="lp-benefit-card lp-benefit-card--publisher">
                    <div className="lp-benefit-icon lp-benefit-icon--publisher">
                      <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="lp-benefit-title">{title}</h3>
                      <p className="lp-benefit-desc">{desc}</p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
            <div>
              <div className="lp-col-badge lp-col-badge--sponsor">
                <div className="lp-col-badge-dot lp-col-badge-dot--sponsor" />
                <span>For Sponsors</span>
              </div>
              <div className="lp-benefit-list">
                {sponsorBenefits.map(({ Icon, title, desc }) => (
                  <article key={title} className="lp-benefit-card lp-benefit-card--sponsor">
                    <div className="lp-benefit-icon lp-benefit-icon--sponsor">
                      <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="lp-benefit-title">{title}</h3>
                      <p className="lp-benefit-desc">{desc}</p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section
          aria-labelledby="how-heading"
          className="bg-[#f7f6f3] dark:bg-[#1e1d1b] border border-border rounded-xl p-[clamp(2rem,5vw,3.5rem)]"
        >
          <header className="text-center mb-12">
            <h2
              id="how-heading"
              className="font-['var(--font-syne)','Syne',sans-serif] text-[clamp(1.75rem,3vw,2.5rem)] font-extrabold tracking-[-0.045em] text-text-primary mb-3"
            >
              Up and running in three steps
            </h2>
            <p className="text-base text-text-secondary leading-relaxed max-w-115 mx-auto">
              No sales calls, no contracts. Sign up and close your first deal today.
            </p>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
            <div
              className="hidden md:block absolute top-6.75 left-[calc(33.33%-8px)] right-[calc(33.33%-8px)] h-px bg-linear-to-r from-primary to-border pointer-events-none z-0"
              aria-hidden="true"
            />

            {steps.map(({ number, title, desc }, i) => (
              <div key={number} className="relative z-1">
                <div
                  className={`
          w-13.5 h-13.5 rounded-full
          border-2 border-border
          flex items-center justify-center
          mb-5 shadow-sm
          transition-all duration-200
          ${i === 0 ? 'bg-primary border-primary shadow-[0_0_0_1px_rgba(241,90,36,0.5),0_12px_36px_rgba(241,90,36,0.48)]' : 'bg-white'}
        `}
                >
                  <span
                    className={`
            font-['var(--font-syne)','Syne',sans-serif]
            text-base font-extrabold tracking-[-0.03em]
            ${i === 0 ? 'text-white' : 'text-text-secondary'}
          `}
                  >
                    {number}
                  </span>
                </div>
                <h3 className="font-['var(--font-syne)','Syne',sans-serif] text-[1.05rem] font-bold tracking-[-0.025em] text-text-primary mb-2">
                  {title}
                </h3>
                <p className="text-sm text-text-secondary leading-relaxed m-0">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="relative bg-[#0f0e0c] rounded-3xl py-20 md:py-24 px-6 overflow-hidden text-center">
          <div
            className="absolute inset-0 bg-[radial-gradient(ellipse_65%_80%_at_50%_100%,rgba(241,90,36,0.22)_0%,transparent_60%)]"
            aria-hidden="true"
          />

          <div
            className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.028)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.028)_1px,transparent_1px)] bg-size:32px_32px"
            aria-hidden="true"
          />

          <div className="relative z-10">
            <h2 className="text-bg font-display text-4xl md:text-5xl font-extrabold tracking-tighter  leading-none mb-6">
              Your next partnership <br />
              <span className="text-primary">starts here.</span>
            </h2>

            <p className="text-base font-body text-zinc-400 mb-10 max-w-96 mx-auto">
              Join 500+ publishers and sponsors already growing together on Anvara.
            </p>

            <Link
              href="/login"
              className="inline-flex items-center gap-1 bg-primary text-white border-none rounded-md py-4 px-10 font-inherit text-base font-bold cursor-pointer whitespace-nowrap shadow-[0_0_0_1px_rgba(241,90,36,0.5),0_12px_36px_rgba(241,90,36,0.48)] transition-[background,transform,box-shadow] duration-150 hover:bg-primary-hover hover:-translate-y-0.5 hover:shadow-[0_0_0_1px_rgba(241,90,36,0.6),0_12px_32px_rgba(241,90,36,0.5)] focus-visible:outline focus-visible:outline-primary focus-visible:outline-offset-3"
            >
              Get Started Free
              <ArrowRight size={20} strokeWidth={2} aria-hidden="true" />
            </Link>

            <p className="mt-5 text-sm text-zinc-500 tracking-tight">
              No credit card required&nbsp;·&nbsp;Free forever plan&nbsp;·&nbsp;Trusted by 500+
              publishers
            </p>
          </div>
        </section>
      </div>
    </>
  );
}
