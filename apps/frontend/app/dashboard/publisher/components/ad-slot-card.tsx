'use client';

import type { Placement } from '@/lib/types';
import { CircleCheck, Clock, Mail, Mic, Monitor, MousePointerClick, Pencil, Trash2, TrendingUp, Video } from 'lucide-react';
import React from 'react';
import { useFormStatus } from 'react-dom';
import { deleteAdSlot } from '../actions';

interface AdSlotCardProps {
  adSlot: {
    id: string;
    name: string;
    description?: string;
    type: string;
    basePrice: number;
    isAvailable: boolean;
  };
  placements?: Placement[];
  onEdit?: () => void;
}

const typeConfig: Record<string, {
  bg: string;
  color: string;
  label: string;
  icon: React.ReactNode
}> = {
  DISPLAY: { bg: 'bg-blue-100 dark:bg-blue-950', color: 'text-blue-700 dark:text-blue-400', label: 'Display', icon: <Monitor size={11} strokeWidth={2.5} /> },
  VIDEO: { bg: 'bg-red-100 dark:bg-red-950', color: 'text-red-700 dark:text-red-400', label: 'Video', icon: <Video size={11} strokeWidth={2.5} /> },
  NEWSLETTER: { bg: 'bg-purple-100 dark:bg-purple-950', color: 'text-purple-700 dark:text-purple-400', label: 'Newsletter', icon: <Mail size={11} strokeWidth={2.5} /> },
  PODCAST: { bg: 'bg-orange-100 dark:bg-orange-950', color: 'text-orange-700 dark:text-orange-400', label: 'Podcast', icon: <Mic size={11} strokeWidth={2.5} /> },
};

function DeleteButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      title="Delete"
      className={`inline-flex cursor-pointer items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl transition-colors ${pending
        ? 'text-zinc-400 cursor-not-allowed'
        : 'text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 hover:text-red-700'
        }`}
    >
      <Trash2 size={13} strokeWidth={2} />
      {pending ? 'Deleting…' : 'Delete'}
    </button>
  );
}

export function AdSlotCard({ adSlot, placements = [], onEdit }: AdSlotCardProps) {
  const totalImpressions = placements.reduce((sum, p) => sum + p.impressions, 0);
  const totalClicks = placements.reduce((sum, p) => sum + p.clicks, 0);
  const totalRevenue = placements.reduce((sum, p) => sum + Number(p.agreedPrice), 0);
  const ctr = totalImpressions > 0 ? ((totalClicks / totalImpressions) * 100).toFixed(1) : null;
  const hasStats = placements.length > 0;
  const type = typeConfig[adSlot.type] ?? {
    bg: 'bg-zinc-100 dark:bg-zinc-800',
    color: 'text-zinc-700 dark:text-zinc-300',
    label: adSlot.type,
    icon: <Monitor size={11} strokeWidth={2.5} />
  };

  return (
    <div className="bg-white cursor-pointer dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl overflow-hidden flex flex-col h-full shadow-sm hover:shadow-md transition-transform hover:-translate-y-1">
      <div className="p-6 flex flex-col flex-1 gap-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-lg font-bold leading-tight tracking-tight text-zinc-900 dark:text-white flex-1">
            {adSlot.name}
          </h3>

          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-widest shrink-0 ${type.bg} ${type.color}`}>
            {type.icon}
            {type.label}
          </span>
        </div>

        {adSlot.description && (
          <p className="text-sm text-zinc-600 dark:text-zinc-400 line-clamp-2">
            {adSlot.description}
          </p>
        )}

        {hasStats && (
          <div className="flex flex-col gap-1.5 pt-4 border-t border-zinc-100 dark:border-zinc-800">
            <div className="flex items-center gap-1.5 text-xs text-zinc-500 font-medium">
              <TrendingUp size={12} strokeWidth={2} />
              <span>{placements.length} placement{placements.length !== 1 ? 's' : ''}</span>
              <span className="text-zinc-300 dark:text-zinc-700">·</span>
              <span>${totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })} earned</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-zinc-400">
              <MousePointerClick size={12} strokeWidth={2} />
              <span>{totalImpressions.toLocaleString()} impr.</span>
              <span className="text-zinc-300 dark:text-zinc-700">·</span>
              <span>{totalClicks.toLocaleString()} clicks</span>
              {ctr && (
                <>
                  <span className="text-zinc-300 dark:text-zinc-700">·</span>
                  <span>{ctr}% CTR</span>
                </>
              )}
            </div>
          </div>
        )}

        <div className="flex items-center justify-between mt-auto pt-4 border-t border-zinc-100 dark:border-zinc-800">
          <span className={`inline-flex items-center gap-1.5 text-sm font-medium ${adSlot.isAvailable
            ? 'text-emerald-600 dark:text-emerald-500'
            : 'text-zinc-500'
            }`}>
            {adSlot.isAvailable ? (
              <CircleCheck size={15} strokeWidth={2} />
            ) : (
              <Clock size={15} strokeWidth={2} />
            )}
            {adSlot.isAvailable ? 'Available' : 'Booked'}
          </span>

          <div className="text-right">
            <span className="font-display text-xl font-extrabold tracking-tighter text-zinc-900 dark:text-white">
              ${Number(adSlot.basePrice).toLocaleString()}
            </span>
            <span className="text-xs text-zinc-500 dark:text-zinc-400">/mo</span>
          </div>
        </div>
      </div>

      <div className="border-t border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-6 py-4 flex items-center justify-end gap-3">
        <button
          onClick={onEdit}
          className="inline-flex cursor-pointer items-center gap-1.5 px-4 py-2 text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:bg-white dark:hover:bg-zinc-900 hover:text-zinc-900 dark:hover:text-white rounded-2xl transition-all active:scale-[0.97]"
        >
          <Pencil size={13} strokeWidth={2} />
          Edit
        </button>

        <div className="w-px h-4 bg-zinc-200 dark:bg-zinc-800" />

        <form
          action={async (formData) => { await deleteAdSlot(formData); }}
          onSubmit={(e) => {
            if (!window.confirm('Delete this ad slot? This cannot be undone.')) {
              e.preventDefault();
            }
          }}
        >
          <input type="hidden" name="id" value={adSlot.id} />
          <DeleteButton />
        </form>
      </div>
    </div>
  );
}