'use client';

import { trackCampaignCreated, trackCampaignUpdated } from '@/lib/analytics';
import { useToast } from '@/app/components/toast';
import { X } from 'lucide-react';
import { useActionState, useEffect, useRef } from 'react';
import { useFormStatus } from 'react-dom';
import { createCampaign, updateCampaign } from '../actions';

interface Campaign {
  id: string;
  name: string;
  description?: string;
  budget: number;
  cpmRate?: number;
  cpcRate?: number;
  startDate: string;
  endDate: string;
  status: 'DRAFT' | 'ACTIVE' | 'PAUSED' | 'COMPLETED' | 'APPROVED';
}

interface CampaignFormProps {
  isOpen: boolean;
  onClose: () => void;
  campaign?: Campaign;
}

function SubmitButton({ isEdit }: { isEdit: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="bg-orange-600 hover:bg-orange-700 disabled:bg-orange-400 text-white font-semibold px-6 py-3 rounded-2xl transition-all active:scale-[0.97] disabled:cursor-not-allowed flex items-center justify-center gap-2 min-w-40"
    >
      {pending ? 'Saving…' : isEdit ? 'Update Campaign' : 'Create Campaign'}
    </button>
  );
}

export function CampaignForm({ isOpen, onClose, campaign }: CampaignFormProps) {
  const isEdit = !!campaign;
  const formRef = useRef<HTMLFormElement>(null);
  const { success, error } = useToast();
  const [formState, formAction] = useActionState(
    isEdit ? updateCampaign.bind(null, campaign.id) : createCampaign,
    {}
  );

  useEffect(() => {
    if (formState.success) {
      if (isEdit) {
        trackCampaignUpdated({ campaignId: campaign!.id, newStatus: campaign!.status });
        success('Your campaign has been updated.', 'Campaign updated');
      } else {
        const form = formRef.current;
        const name = (form?.elements.namedItem('name') as HTMLInputElement)?.value ?? '';
        const budget = Number((form?.elements.namedItem('budget') as HTMLInputElement)?.value ?? 0);
        trackCampaignCreated({ campaignName: name, budget });
        success('Your new campaign is ready to go.', 'Campaign created');
      }
      onClose();
    }
  }, [formState.success, onClose, isEdit, campaign, success]);

  useEffect(() => {
    if (formState.error) {
      error(formState.error, 'Something went wrong');
    }
  }, [formState.error, error]);

  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '';
    return new Date(dateStr).toISOString().split('T')[0];
  };

  return (
    <div
      className="fixed inset-0 z-25 flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-scale-in absolute top-0 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-3xl w-full max-w-125 max-h-[90vh] shadow-2xl overflow-hidden flex flex-col">
        <div className="flex items-center justify-between px-8 py-6 border-b border-zinc-200 dark:border-zinc-800 shrink-0">
          <h2 className="font-display text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
            {isEdit ? 'Edit Campaign' : 'New Campaign'}
          </h2>
          <button
            onClick={onClose}
            aria-label="Close"
            className="w-9 h-9 flex items-center justify-center rounded-2xl border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          >
            <X size={17} strokeWidth={2.5} className="text-zinc-500" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-8">
          <form ref={formRef} action={formAction} className="flex flex-col gap-6">
            {formState.error && (
              <div
                role="alert"
                className="bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-2xl p-4 text-sm text-red-700 dark:text-red-400"
              >
                {formState.error}
              </div>
            )}

            <div>
              <label htmlFor="name" className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
                Campaign Name *
              </label>
              <input
                type="text"
                id="name"
                name="name"
                defaultValue={campaign?.name}
                placeholder="Summer 2026 Campaign"
                className="w-full bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 focus:border-orange-500 focus:ring-1 focus:ring-orange-500 rounded-2xl px-4 py-3 text-sm outline-none transition-all"
              />
              {formState.fieldErrors?.name && (
                <p className="mt-1 text-xs text-red-600">{formState.fieldErrors.name}</p>
              )}
            </div>

            <div>
              <label htmlFor="description" className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
                Description
              </label>
              <textarea
                id="description"
                name="description"
                defaultValue={campaign?.description}
                rows={4}
                placeholder="Describe your campaign goals…"
                className="w-full resize-y min-h-25 bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 focus:border-orange-500 focus:ring-1 focus:ring-orange-500 rounded-2xl px-4 py-3.5 text-sm outline-none transition-all"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label htmlFor="budget" className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
                  Budget ($) *
                </label>
                <input
                  type="number"
                  id="budget"
                  name="budget"
                  defaultValue={campaign?.budget}
                  min="0"
                  step="0.01"
                  placeholder="5000"
                  className="w-full bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 focus:border-orange-500 focus:ring-1 focus:ring-orange-500 rounded-2xl px-4 py-3 text-sm outline-none transition-all"
                />
                {formState.fieldErrors?.budget && (
                  <p className="mt-1 text-xs text-red-600">{formState.fieldErrors.budget}</p>
                )}
              </div>

              {isEdit && (
                <div>
                  <label htmlFor="status" className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
                    Status
                  </label>
                  <select
                    id="status"
                    name="status"
                    defaultValue={campaign?.status}
                    className="w-full bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 focus:border-orange-500 focus:ring-1 focus:ring-orange-500 rounded-2xl px-4 py-3 text-sm outline-none transition-all"
                  >
                    <option value="DRAFT">Draft</option>
                    <option value="ACTIVE">Active</option>
                    <option value="PAUSED">Paused</option>
                    <option value="COMPLETED">Completed</option>
                  </select>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label htmlFor="cpmRate" className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
                  CPM Rate ($)
                </label>
                <input
                  type="number"
                  id="cpmRate"
                  name="cpmRate"
                  defaultValue={campaign?.cpmRate}
                  min="0"
                  step="0.01"
                  placeholder="2.50"
                  className="w-full bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 focus:border-orange-500 focus:ring-1 focus:ring-orange-500 rounded-2xl px-4 py-3 text-sm outline-none transition-all"
                />
              </div>
              <div>
                <label htmlFor="cpcRate" className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
                  CPC Rate ($)
                </label>
                <input
                  type="number"
                  id="cpcRate"
                  name="cpcRate"
                  defaultValue={campaign?.cpcRate}
                  min="0"
                  step="0.01"
                  placeholder="0.50"
                  className="w-full bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 focus:border-orange-500 focus:ring-1 focus:ring-orange-500 rounded-2xl px-4 py-3 text-sm outline-none transition-all"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label htmlFor="startDate" className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
                  Start Date *
                </label>
                <input
                  type="date"
                  id="startDate"
                  name="startDate"
                  defaultValue={formatDate(campaign?.startDate)}
                  className="w-full bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 focus:border-orange-500 focus:ring-1 focus:ring-orange-500 rounded-2xl px-4 py-3 text-sm outline-none transition-all"
                />
                {formState.fieldErrors?.startDate && (
                  <p className="mt-1 text-xs text-red-600">{formState.fieldErrors.startDate}</p>
                )}
              </div>
              <div>
                <label htmlFor="endDate" className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
                  End Date *
                </label>
                <input
                  type="date"
                  id="endDate"
                  name="endDate"
                  defaultValue={formatDate(campaign?.endDate)}
                  className="w-full bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 focus:border-orange-500 focus:ring-1 focus:ring-orange-500 rounded-2xl px-4 py-3 text-sm outline-none transition-all"
                />
                {formState.fieldErrors?.endDate && (
                  <p className="mt-1 text-xs text-red-600">{formState.fieldErrors.endDate}</p>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-3 text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-2xl transition-colors"
              >
                Cancel
              </button>
              <SubmitButton isEdit={isEdit} />
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}