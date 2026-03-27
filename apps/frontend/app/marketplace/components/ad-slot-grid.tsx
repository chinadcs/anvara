'use client';

import { trackListingClick } from '@/lib/analytics';
import type { AdSlot } from '@/lib/types';
import { ArrowRight, CircleCheck, Clock, Mail, Mic, Monitor, Search, Video } from 'lucide-react';
import Link from 'next/link';
import React from 'react';

const typeConfig: Record<string, {
  bg: string;
  color: string;
  label: string;
  icon: React.ReactNode
}> = {
  DISPLAY: {
    bg: 'bg-blue-100 dark:bg-blue-950',
    color: 'text-blue-700 dark:text-blue-400',
    label: 'Display',
    icon: <Monitor size={11} strokeWidth={2.5} />
  },
  VIDEO: {
    bg: 'bg-red-100 dark:bg-red-950',
    color: 'text-red-700 dark:text-red-400',
    label: 'Video',
    icon: <Video size={11} strokeWidth={2.5} />
  },
  NEWSLETTER: {
    bg: 'bg-purple-100 dark:bg-purple-950',
    color: 'text-purple-700 dark:text-purple-400',
    label: 'Newsletter',
    icon: <Mail size={11} strokeWidth={2.5} />
  },
  PODCAST: {
    bg: 'bg-orange-100 dark:bg-orange-950',
    color: 'text-orange-700 dark:text-orange-400',
    label: 'Podcast',
    icon: <Mic size={11} strokeWidth={2.5} />
  },
};

export function AdSlotGrid({ adSlots }: { adSlots: AdSlot[] }) {
  if (adSlots.length === 0) {
    return (
      <div className="bg-white dark:bg-zinc-900 border-2 border-dashed border-zinc-300 dark:border-zinc-700 rounded-3xl p-16 flex flex-col items-center gap-4 text-center">
        <div className="w-12 h-12 rounded-2xl bg-orange-100 dark:bg-orange-950 flex items-center justify-center text-2xl">
          <Search size={20} strokeWidth={2.5} className="text-orange-600 dark:text-orange-500" />
        </div>
        <p className="font-display text-lg font-bold text-zinc-900 dark:text-white">
          No slots available
        </p>
        <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-xs">
          Check back soon — publishers are onboarding every day.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {adSlots.map((slot, i) => {
        const type = typeConfig[slot.type] ?? {
          bg: 'bg-zinc-100 dark:bg-zinc-800',
          color: 'text-zinc-700 dark:text-zinc-300',
          label: slot.type,
          icon: <Monitor size={11} strokeWidth={2.5} />
        };

        return (
          <Link
            key={slot.id}
            href={`/marketplace/${slot.id}`}
            className="group block animate-fade-up"
            style={{ animationDelay: `${i * 0.05}s` }}
            onClick={() =>
              trackListingClick({
                listingId: slot.id,
                listingName: slot.name,
                listingType: slot.type,
                price: Number(slot.basePrice),
                position: i,
              })
            }
          >
            <div className="h-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 flex flex-col transition-all duration-200 hover:border-orange-200 dark:hover:border-orange-800 hover:shadow-lg group-hover:-translate-y-0.5">
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-display text-lg font-bold leading-tight tracking-tight text-zinc-900 dark:text-white flex-1">
                  {slot.name}
                </h3>

                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-semibold uppercase tracking-widest shrink-0 ${type.bg} ${type.color}`}>
                  {type.icon}
                  {type.label}
                </span>
              </div>

              {slot.publisher && (
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 font-medium">
                  by {slot.publisher.name}
                </p>
              )}

              {slot.description && (
                <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-400 line-clamp-2 flex-1">
                  {slot.description}
                </p>
              )}

              <div className="mt-auto pt-6 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
                <div className={`inline-flex items-center gap-1.5 text-xs font-medium ${slot.isAvailable ? 'text-emerald-600 dark:text-emerald-500' : 'text-zinc-500'}`}>
                  {slot.isAvailable ? (
                    <CircleCheck size={15} strokeWidth={2} />
                  ) : (
                    <Clock size={15} strokeWidth={2} />
                  )}
                  {slot.isAvailable ? 'Available' : 'Booked'}
                </div>

                <div className="flex items-center gap-2">
                  <div className="text-right">
                    <span className="font-display text-xl font-extrabold tracking-tighter text-zinc-900 dark:text-white">
                      ${Number(slot.basePrice).toLocaleString()}
                    </span>
                    <span className="text-xs text-zinc-500 dark:text-zinc-400">/mo</span>
                  </div>
                  <ArrowRight
                    size={16}
                    strokeWidth={2.5}
                    className="text-zinc-400 group-hover:text-orange-500 transition-colors"
                  />
                </div>
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}