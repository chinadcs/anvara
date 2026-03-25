'use client';

import { unbookAdSlot } from '@/lib/data/ad-slot-actions';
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
      className="ml-3 text-sm text-[--color-primary] underline hover:opacity-80"
    >
      {isPending ? 'Resetting...' : 'Reset listing'}
    </button>
  );
}
