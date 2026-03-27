'use client';

import { trackMarketplaceFilter, trackMarketplaceSearch } from '@/lib/analytics';
import { Search, X } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useTransition } from 'react';

const SLOT_TYPES = ['DISPLAY', 'VIDEO', 'NEWSLETTER', 'PODCAST'] as const;
type SlotType = (typeof SLOT_TYPES)[number];

const TYPE_LABELS: Record<SlotType, string> = {
  DISPLAY: 'Display',
  VIDEO: 'Video',
  NEWSLETTER: 'Newsletter',
  PODCAST: 'Podcast',
};

interface MarketplaceFiltersProps {
  q: string;
  type: string;
  available: string;
}

export function MarketplaceFilters({ q, type, available }: MarketplaceFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  const push = useCallback(
    (overrides: Record<string, string>) => {
      const params = new URLSearchParams();
      if (q) params.set('q', q);
      if (type) params.set('type', type);
      if (available) params.set('available', available);
      for (const [k, v] of Object.entries(overrides)) {
        if (v) params.set(k, v);
        else params.delete(k);
      }
      params.delete('page');
      startTransition(() => {
        router.push(`${pathname}?${params.toString()}`, { scroll: false });
      });
    },
    [router, pathname, q, type, available]
  );

  const hasFilters = !!q || !!type || !!available;

  return (
    <div className={`flex flex-col gap-3 transition-opacity ${isPending ? 'opacity-70' : 'opacity-100'}`}>
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-55">
          <Search
            size={14}
            strokeWidth={2}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none"
          />
          <input
            type="search"
            placeholder="Search ad slots…"
            defaultValue={q}
            onChange={(e) => {
              const value = e.target.value;
              push({ q: value });
              if (value) trackMarketplaceSearch({ query: value, filterType: type, filterAvailable: available, resultCount: -1 });
            }}
            className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl text-sm focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none transition-all"
          />
        </div>

        <select
          value={available}
          onChange={(e) => {
            push({ available: e.target.value });
            trackMarketplaceFilter({ filterName: 'availability', filterValue: e.target.value });
          }}
          className="px-4 py-2.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl text-sm cursor-pointer min-w-32.5 focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none transition-all text-zinc-700 dark:text-zinc-300"
        >
          <option value="">All slots</option>
          <option value="true">Available</option>
          <option value="false">Unavailable</option>
        </select>

        {hasFilters && (
          <button
            onClick={() => push({ q: '', type: '', available: '' })}
            className="inline-flex items-center cursor-pointer gap-1.5 px-4 py-2.5 bg-transparent border border-zinc-200 dark:border-zinc-700 rounded-xl text-sm text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 hover:border-primary-hover dark:hover:bg-zinc-800 transition-all whitespace-nowrap"
          >
            <X size={12} strokeWidth={2} />
            Clear
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {SLOT_TYPES.map((t) => {
          const active = type === t;
          return (
            <button
              key={t}
              onClick={() => {
                const next = active ? '' : t;
                push({ type: next });
                trackMarketplaceFilter({ filterName: 'type', filterValue: next });
              }}
              className={`px-4 py-1.5 text-sm cursor-pointer rounded-lg border transition-all font-medium
                ${active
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
  );
}