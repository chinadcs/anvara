'use client';

import { unbookAdSlot } from '@/lib/data/ad-slot-actions';
import { RotateCcw } from 'lucide-react';
import { useTransition } from 'react';

export function ResetButton({ adSlotId }: { adSlotId: string }) {
  const [isPending, startTransition] = useTransition();

  return (
    <button
      onClick={() => {
        startTransition(async () => {
          await unbookAdSlot(adSlotId);
        });
      }}
      disabled={isPending}
      className={`inline-flex items-center gap-1.5 text-sm font-medium text-orange-600 hover:text-orange-700 dark:text-orange-500 dark:hover:text-orange-400 transition-all ${isPending
        ? 'opacity-60 cursor-not-allowed'
        : 'hover:underline underline-offset-2 cursor-pointer active:scale-95'
        }`}
    >
      <RotateCcw
        size={13}
        strokeWidth={2}
        className={isPending ? 'animate-spin' : ''}
      />
      {isPending ? 'Resetting…' : 'Reset listing'}
    </button>
  );
}