'use client';

import { useToast } from '@/app/components/toast';
import type { AdSlot } from '@/lib/types';
import { useActionState, useEffect } from 'react';
import { useFormStatus } from 'react-dom';
import { createAdSlot, updateAdSlot } from '../actions';

interface AdSlotFormProps {
  item?: AdSlot;
  onClose: () => void;
}

function SubmitButton({ isEdit }: { isEdit: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="bg-orange-600 hover:bg-orange-700 disabled:bg-orange-400 text-white font-semibold px-6 py-3 rounded-2xl transition-all active:scale-[0.97] disabled:cursor-not-allowed flex items-center justify-center gap-2 min-w-40"
    >
      {pending ? 'Saving…' : isEdit ? 'Update Ad Slot' : 'Create Ad Slot'}
    </button>
  );
}

export function AdSlotForm({ item, onClose }: AdSlotFormProps) {
  const isEdit = !!item;
  const { success, error } = useToast();
  const [state, formAction] = useActionState(
    isEdit ? updateAdSlot.bind(null, item.id) : createAdSlot,
    {}
  );

  useEffect(() => {
    if (state.success) {
      success(
        isEdit ? 'Your ad slot has been updated.' : 'Your new ad slot is live.',
        isEdit ? 'Ad slot updated' : 'Ad slot created'
      );
      onClose();
    }
  }, [state.success, onClose, isEdit, success]);

  useEffect(() => {
    if (state.error) {
      error(state.error, 'Something went wrong');
    }
  }, [state.error, error]);

  return (
    <form action={formAction} className="flex flex-col gap-6">
      {isEdit && <input type="hidden" name="id" value={item.id} />}

      {state.error && (
        <div
          role="alert"
          className="bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-2xl p-4 text-sm text-red-700 dark:text-red-400"
        >
          {state.error}
        </div>
      )}

      <div>
        <label htmlFor="slot-name" className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
          Name *
        </label>
        <input
          type="text"
          id="slot-name"
          name="name"
          required
          defaultValue={item?.name}
          placeholder="Homepage Banner"
          className="w-full bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 focus:border-orange-500 focus:ring-1 focus:ring-orange-500 rounded-2xl px-4 py-3 text-sm outline-none transition-all"
        />
        {state.fieldErrors?.name && (
          <p className="mt-1 text-xs text-red-600">{state.fieldErrors.name}</p>
        )}
      </div>

      <div>
        <label htmlFor="slot-description" className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
          Description
        </label>
        <textarea
          id="slot-description"
          name="description"
          defaultValue={item?.description}
          rows={4}
          placeholder="Describe this ad slot…"
          className="w-full resize-y min-h-25 bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 focus:border-orange-500 focus:ring-1 focus:ring-orange-500 rounded-2xl px-4 py-3.5 text-sm outline-none transition-all"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <label htmlFor="slot-type" className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
            Type *
          </label>
          <select
            id="slot-type"
            name="type"
            required
            defaultValue={item?.type ?? ''}
            className="w-full bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 focus:border-orange-500 focus:ring-1 focus:ring-orange-500 rounded-2xl px-4 py-3 text-sm outline-none transition-all cursor-pointer"
          >
            <option value="">Select type…</option>
            <option value="DISPLAY">Display</option>
            <option value="VIDEO">Video</option>
            <option value="NEWSLETTER">Newsletter</option>
            <option value="PODCAST">Podcast</option>
          </select>
          {state.fieldErrors?.type && (
            <p className="mt-1 text-xs text-red-600">{state.fieldErrors.type}</p>
          )}
        </div>

        <div>
          <label htmlFor="slot-basePrice" className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
            Price ($/mo) *
          </label>
          <input
            type="number"
            id="slot-basePrice"
            name="basePrice"
            required
            defaultValue={item?.basePrice}
            min="0.01"
            step="0.01"
            placeholder="500"
            className="w-full bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 focus:border-orange-500 focus:ring-1 focus:ring-orange-500 rounded-2xl px-4 py-3 text-sm outline-none transition-all"
          />
          {state.fieldErrors?.basePrice && (
            <p className="mt-1 text-xs text-red-600">{state.fieldErrors.basePrice}</p>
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
  );
}