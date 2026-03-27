'use client';

import { Pagination } from '@/app/components/pagination';
import type { AdSlot, Placement } from '@/lib/types';
import { sendGAEvent } from '@next/third-parties/google';
import { Search, X } from 'lucide-react';
import { useState } from 'react';
import { AdSlotCard } from './ad-slot-card';
import { AdSlotForm } from './ad-slot-form';

const PAGE_SIZE = 6;
const SLOT_TYPES = ['DISPLAY', 'VIDEO', 'NEWSLETTER', 'PODCAST'] as const;
type SlotType = (typeof SLOT_TYPES)[number];
const TYPE_LABELS: Record<SlotType, string> = {
  DISPLAY: 'Display',
  VIDEO: 'Video',
  NEWSLETTER: 'Newsletter',
  PODCAST: 'Podcast',
};

interface AdSlotListProps {
  adSlots: AdSlot[];
  placements: Placement[];
}

export function AdSlotList({ adSlots, placements }: AdSlotListProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [q, setQ] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [availFilter, setAvailFilter] = useState('');

  const editingSlot = adSlots.find((s) => s.id === editingId) ?? null;

  const qLower = q.toLowerCase();
  const filtered = adSlots
    .filter((s) => !qLower || s.name.toLowerCase().includes(qLower) || s.description?.toLowerCase().includes(qLower))
    .filter((s) => !typeFilter || s.type === typeFilter)
    .filter((s) => availFilter === '' || (availFilter === 'true' ? s.isAvailable : !s.isAvailable));

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visibleSlots = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const setFilter = (setter: (v: string) => void, value: string) => {
    setter(value);
    setPage(1);
  };

  const hasFilters = !!q || !!typeFilter || !!availFilter;

  if (adSlots.length === 0) {
    return (
      <div className="bg-white dark:bg-zinc-900 border-2 border-dashed border-zinc-300 dark:border-zinc-700 rounded-3xl p-16 flex flex-col items-center gap-4 text-center">
        <div className="w-12 h-12 rounded-2xl bg-orange-100 dark:bg-orange-950 flex items-center justify-center text-3xl">
          📋
        </div>
        <p className="font-display text-lg font-bold text-zinc-900 dark:text-white">
          No ad slots yet
        </p>
        <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-xs">
          Create your first ad slot to start earning from your audience.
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
                placeholder="Search slots…"
                value={q}
                onChange={(e) => setFilter(setQ, e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-2xl text-sm focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none transition-all"
              />
            </div>

            <select
              value={availFilter}
              onChange={(e) => setFilter(setAvailFilter, e.target.value)}
              className="px-4 py-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-2xl text-sm cursor-pointer min-w-32.5 focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none transition-all"
            >
              <option value="">All slots</option>
              <option value="true">Available</option>
              <option value="false">Unavailable</option>
            </select>

            {hasFilters && (
              <button
                onClick={() => {
                  setQ('');
                  setTypeFilter('');
                  setAvailFilter('');
                  setPage(1);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-3 bg-transparent border border-zinc-200 dark:border-zinc-700 rounded-2xl text-sm text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap"
              >
                <X size={12} strokeWidth={2} />
                Clear
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {SLOT_TYPES.map((t) => {
              const active = typeFilter === t;
              return (
                <button
                  key={t}
                  onClick={() => setFilter(setTypeFilter, active ? '' : t)}
                  className={`px-4 py-1.5 text-sm rounded-full border transition-all font-medium ${active
                    ? 'bg-orange-600 border-orange-600 text-white'
                    : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:border-zinc-300 dark:hover:border-zinc-600'
                    }`}
                >
                  {TYPE_LABELS[t]}
                </button>
              );
            })}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="bg-white dark:bg-zinc-900 border-2 border-dashed border-zinc-300 dark:border-zinc-700 rounded-3xl p-16 text-center">
            <p className="text-zinc-500 dark:text-zinc-400 text-sm">
              No slots match your filters.
            </p>
          </div>
        ) : (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {visibleSlots.map((slot, i) => (
                <div
                  key={slot.id}
                  className="animate-fade-up"
                  style={{ animationDelay: `${i * 0.06}s` }}
                >
                  <AdSlotCard
                    adSlot={slot}
                    placements={placements.filter((p) => p.adSlotId === slot.id)}
                    onEdit={() => setEditingId(slot.id)}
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

      {editingSlot && (
        <div
          className="fixed inset-0 z-25 flex items-center justify-center bg-black/60 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditingId(null);
          }}
        >
          <div className="animate-scale-in bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-3xl w-full max-w-115 max-h-[90vh] overflow-hidden shadow-2xl flex flex-col">
            <div className="flex items-center justify-between px-8 py-6 border-b border-zinc-200 dark:border-zinc-800">
              <h2 className="font-display text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
                Edit Ad Slot
              </h2>
              <button
                onClick={() => {
                  setEditingId(null);
                  sendGAEvent('event', 'buttonClicked', { value: 'xyz' });
                }}
                className="w-9 h-9 flex items-center justify-center rounded-2xl border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                <X size={17} strokeWidth={2.5} className="text-zinc-500" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-8">
              <AdSlotForm item={editingSlot} onClose={() => setEditingId(null)} />
            </div>
          </div>
        </div>
      )}
    </>
  );
}