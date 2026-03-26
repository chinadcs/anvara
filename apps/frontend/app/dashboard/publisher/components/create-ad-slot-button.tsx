'use client';

import { Plus, X } from 'lucide-react';
import { useState } from 'react';
import { AdSlotForm } from './ad-slot-form';

export function CreateAdSlotButton() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="inline-flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white font-semibold text-sm px-5 py-2.5 rounded-xl transition-all active:scale-[0.97] shadow-sm"
      >
        <Plus size={15} strokeWidth={2.5} />
        New Ad Slot
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 z-100 flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsOpen(false);
          }}
        >
          <div
            className="animate-scale-in bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-3xl w-full max-w-115 max-h-[90vh] overflow-hidden shadow-2xl flex flex-col"
          >
            <div className="flex items-center justify-between px-8 py-6 border-b border-zinc-200 dark:border-zinc-800 shrink-0">
              <h2 className="font-display text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
                Create Ad Slot
              </h2>
              <button
                onClick={() => setIsOpen(false)}
                className="w-9 h-9 flex items-center justify-center rounded-2xl border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                <X size={17} strokeWidth={2.5} className="text-zinc-500" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-8">
              <AdSlotForm onClose={() => setIsOpen(false)} />
            </div>
          </div>
        </div>
      )}
    </>
  );
}