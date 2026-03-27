'use client';

import type { Placement } from '@/lib/types';
import { Calendar, CheckCircle2, FileText, MousePointerClick, Pause, Pencil, Play, Trash2, TrendingUp } from 'lucide-react';
import React from 'react';
import { useFormStatus } from 'react-dom';
import { deleteCampaign } from '../actions';

interface CampaignCardProps {
  campaign: {
    id: string;
    name: string;
    description?: string;
    budget: number;
    spent: number;
    status: string;
    startDate: string;
    endDate: string;
  };
  placements?: Placement[];
  onEdit?: () => void;
}

const statusConfig: Record<string, {
  bg: string;
  color: string;
  icon: React.ReactNode;
  label: string
}> = {
  DRAFT: { bg: 'bg-zinc-100 dark:bg-zinc-800', color: 'text-zinc-700 dark:text-zinc-300', icon: <FileText size={11} strokeWidth={2.5} />, label: 'Draft' },
  ACTIVE: { bg: 'bg-emerald-100 dark:bg-emerald-950', color: 'text-emerald-700 dark:text-emerald-400', icon: <Play size={11} strokeWidth={2.5} />, label: 'Active' },
  PAUSED: { bg: 'bg-amber-100 dark:bg-amber-950', color: 'text-amber-700 dark:text-amber-400', icon: <Pause size={11} strokeWidth={2.5} />, label: 'Paused' },
  COMPLETED: { bg: 'bg-blue-100 dark:bg-blue-950', color: 'text-blue-700 dark:text-blue-400', icon: <CheckCircle2 size={11} strokeWidth={2.5} />, label: 'Completed' },
  APPROVED: { bg: 'bg-green-100 dark:bg-green-950', color: 'text-green-700 dark:text-green-400', icon: <CheckCircle2 size={11} strokeWidth={2.5} />, label: 'Approved' },
};

function formatDate(dateStr: string) {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}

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

export function CampaignCard({ campaign, placements = [], onEdit }: CampaignCardProps) {
  const progress = campaign.budget > 0 ? (Number(campaign.spent) / Number(campaign.budget)) * 100 : 0;
  const totalImpressions = placements.reduce((sum, p) => sum + p.impressions, 0);
  const totalClicks = placements.reduce((sum, p) => sum + p.clicks, 0);
  const totalConversions = placements.reduce((sum, p) => sum + p.conversions, 0);
  const ctr = totalImpressions > 0 ? ((totalClicks / totalImpressions) * 100).toFixed(1) : null;
  const hasStats = placements.length > 0;
  const clamped = Math.min(progress, 100);
  const status = statusConfig[campaign.status] ?? statusConfig.DRAFT;

  const progressColor = clamped > 80
    ? 'bg-red-500'
    : clamped > 50
      ? 'bg-amber-500'
      : 'bg-orange-600';

  return (
    <div className="bg-white cursor-pointer dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl overflow-hidden flex flex-col h-full shadow-sm hover:shadow-md hover:-translate-y-1 transition-transform">
      <div className="p-6 flex flex-col flex-1 gap-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-lg font-bold leading-tight tracking-tight text-zinc-900 dark:text-white flex-1">
            {campaign.name}
          </h3>

          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-widest shrink-0 ${status.bg} ${status.color}`}>
            {status.icon}
            {status.label}
          </span>
        </div>

        {campaign.description && (
          <p className="text-sm text-zinc-600 dark:text-zinc-400 line-clamp-2">
            {campaign.description}
          </p>
        )}

        {hasStats && (
          <div className="flex flex-col gap-1.5 pt-1">
            <div className="flex items-center gap-1.5 text-xs text-zinc-500 font-medium">
              <TrendingUp size={12} strokeWidth={2} />
              <span>{placements.length} placement{placements.length !== 1 ? 's' : ''}</span>
              <span className="text-zinc-300 dark:text-zinc-700">·</span>
              <span>{totalImpressions.toLocaleString()} impr.</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-zinc-400">
              <MousePointerClick size={12} strokeWidth={2} />
              <span>{totalClicks.toLocaleString()} clicks</span>
              {ctr && (
                <>
                  <span className="text-zinc-300 dark:text-zinc-700">·</span>
                  <span>{ctr}% CTR</span>
                </>
              )}
              {totalConversions > 0 && (
                <>
                  <span className="text-zinc-300 dark:text-zinc-700">·</span>
                  <span>{totalConversions.toLocaleString()} conv.</span>
                </>
              )}
            </div>
          </div>
        )}

        <div className="flex flex-col gap-3 mt-auto">
          <div className="flex justify-between items-center">
            <span className="flex items-center gap-1.5 text-xs text-zinc-500 font-medium">
              <TrendingUp size={13} strokeWidth={2} />
              Budget spent
            </span>
            <span className="text-sm font-semibold text-zinc-900 dark:text-white">
              ${Number(campaign.spent).toLocaleString()}
              <span className="text-zinc-500 font-normal"> / ${Number(campaign.budget).toLocaleString()}</span>
            </span>
          </div>

          <div className="h-1.5 bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-700 ${progressColor}`}
              style={{ width: `${clamped}%` }}
            />
          </div>

          <span className="text-xs text-zinc-500">
            {clamped.toFixed(0)}% used
          </span>
        </div>

        <div className="flex items-center gap-2 pt-4 border-t border-zinc-100 dark:border-zinc-800 mt-auto">
          <Calendar size={14} strokeWidth={2} className="text-zinc-400" />
          <span className="text-xs text-zinc-500">
            {formatDate(campaign.startDate)}
          </span>
          <span className="text-xs text-zinc-300 dark:text-zinc-700">→</span>
          <span className="text-xs text-zinc-500">
            {formatDate(campaign.endDate)}
          </span>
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
          action={async (formData) => { await deleteCampaign(formData); }}
          onSubmit={(e) => {
            if (!window.confirm('Delete this campaign? This cannot be undone.')) {
              e.preventDefault();
            }
          }}
        >
          <input type="hidden" name="id" value={campaign.id} />
          <DeleteButton />
        </form>
      </div>
    </div>
  );
}