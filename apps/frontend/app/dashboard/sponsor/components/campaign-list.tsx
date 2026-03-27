'use client';

import { Pagination } from '@/app/components/pagination';
import type { Campaign, Placement } from '@/lib/types';
import { Megaphone, Search, X } from 'lucide-react';
import { useState } from 'react';
import { CampaignCard } from './campaign-card';
import { CampaignForm } from './campaign-form';

const PAGE_SIZE = 6;
const CAMPAIGN_STATUSES = ['DRAFT', 'ACTIVE', 'PAUSED', 'COMPLETED', 'APPROVED'] as const;
type CampaignStatus = (typeof CAMPAIGN_STATUSES)[number];
const STATUS_LABELS: Record<CampaignStatus, string> = {
  DRAFT: 'Draft',
  ACTIVE: 'Active',
  PAUSED: 'Paused',
  COMPLETED: 'Completed',
  APPROVED: 'Approved',
};

interface CampaignListProps {
  campaigns: Campaign[];
  placements: Placement[];
}

export function CampaignList({ campaigns, placements }: CampaignListProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const editingCampaign = campaigns.find((c) => c.id === editingId) ?? null;

  const qLower = q.toLowerCase();
  const filtered = campaigns
    .filter((c) => !qLower || c.name.toLowerCase().includes(qLower) || c.description?.toLowerCase().includes(qLower))
    .filter((c) => !statusFilter || c.status === statusFilter);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visibleCampaigns = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const setFilter = (setter: (v: string) => void, value: string) => {
    setter(value);
    setPage(1);
  };

  const hasFilters = !!q || !!statusFilter;

  if (campaigns.length === 0) {
    return (
      <div className="bg-white dark:bg-zinc-900 border-2 border-dashed border-zinc-300 dark:border-zinc-700 rounded-3xl p-16 flex flex-col items-center gap-4 text-center">
        <div className="w-12 h-12 rounded-2xl bg-orange-100 dark:bg-orange-950 flex items-center justify-center text-3xl">
          <Megaphone size={20} className="text-orange-600" />
        </div>
        <p className="font-display text-lg font-bold text-zinc-900 dark:text-white">
          No campaigns yet
        </p>
        <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-xs">
          Launch your first campaign to start reaching publishers.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap gap-3">
            <div className="relative flex-1 min-w-50">
              <Search
                size={14}
                strokeWidth={2}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none"
              />
              <input
                type="search"
                placeholder="Search campaigns…"
                value={q}
                onChange={(e) => setFilter(setQ, e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-2xl text-sm focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none transition-all"
              />
            </div>

            {hasFilters && (
              <button
                onClick={() => {
                  setFilter(setQ, '');
                  setFilter(setStatusFilter, '');
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 px-4 py-3 bg-transparent border border-zinc-200 dark:border-zinc-700 rounded-2xl text-sm text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 hover:border-primary-hover dark:hover:bg-zinc-800 transition-colors whitespace-nowrap"
              >
                <X size={12} strokeWidth={2} />
                Clear
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {CAMPAIGN_STATUSES.map((s) => {
              const active = statusFilter === s;
              return (
                <button
                  key={s}
                  onClick={() => setFilter(setStatusFilter, active ? '' : s)}
                  className={`px-4 py-1.5 cursor-pointer text-sm rounded-full border transition-all font-medium ${active
                    ? 'bg-orange-600 border-orange-600 text-white'
                    : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:border-zinc-300 dark:hover:border-zinc-600'
                    }`}
                >
                  {STATUS_LABELS[s]}
                </button>
              );
            })}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="bg-white dark:bg-zinc-900 border-2 border-dashed border-zinc-300 dark:border-zinc-700 rounded-3xl p-16 text-center">
            <p className="text-zinc-500 dark:text-zinc-400 text-sm">
              No campaigns match your filters.
            </p>
          </div>
        ) : (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {visibleCampaigns.map((campaign, i) => (
                <div
                  key={campaign.id}
                  className="animate-fade-up"
                  style={{ animationDelay: `${i * 0.06}s` }}
                >
                  <CampaignCard
                    campaign={campaign}
                    placements={placements.filter((p) => p.campaignId === campaign.id)}
                    onEdit={() => setEditingId(campaign.id)}
                  />
                </div>
              ))}
            </div>

            <Pagination
              page={safePage}
              totalPages={totalPages}
              totalItems={filtered.length}
              pageSize={PAGE_SIZE}
              onPageChange={setPage}
            />
          </>
        )}
      </div>

      <CampaignForm
        isOpen={!!editingId}
        onClose={() => setEditingId(null)}
        campaign={editingCampaign ?? undefined}
      />
    </>
  );
}