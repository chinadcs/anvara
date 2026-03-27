'use client';

import { useToast } from '@/app/components/toast';
import { bookAdSlot, unbookAdSlot } from '@/lib/data/ad-slot-actions';
import { trackBookingCompleted, trackBookingFailed, trackBookingStarted, trackButtonClick } from '@/lib/analytics';
import { AlertCircle, CheckCircle2, RotateCcw, Send } from 'lucide-react';
import { useState, useTransition } from 'react';

interface BookingPanelProps {
  adSlotId: string;
  sponsorId: string;
  sponsorName: string;
  price?: number;
}

export function BookingPanel({ adSlotId, sponsorId, sponsorName, price }: BookingPanelProps) {
  const [message, setMessage] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const { success: toastSuccess, error: toastError } = useToast();

  const handleBooking = () => {
    setError(null);
    trackBookingStarted({ listingId: adSlotId, price: price ?? 0 });
    trackButtonClick('book_placement', 'listing_detail', { listing_id: adSlotId });
    startTransition(async () => {
      const result = await bookAdSlot(adSlotId, sponsorId, message || undefined);
      if (result.success) {
        setBookingSuccess(true);
        trackBookingCompleted({ listingId: adSlotId, sponsorId, hasMessage: !!message });
        toastSuccess('The publisher will be in touch soon.', 'Placement booked!');
      } else {
        const err = result.error ?? 'Failed to book placement';
        setError(err);
        trackBookingFailed({ listingId: adSlotId, error: err });
        toastError(err, 'Booking failed');
      }
    });
  };

  const handleUnbook = () => {
    startTransition(async () => {
      const result = await unbookAdSlot(adSlotId);
      if (result.success) {
        setBookingSuccess(false);
        setMessage('');
        setError(null);
        toastSuccess('Booking removed successfully.', 'Booking cancelled');
      } else {
        const err = result.error ?? 'Failed to reset booking';
        setError(err);
        toastError(err, 'Something went wrong');
      }
    });
  };

  if (bookingSuccess) {
    return (
      <div className="pt-8 border-t border-zinc-200 dark:border-zinc-800">
        <div className="bg-emerald-50 dark:bg-emerald-950 border border-emerald-200 dark:border-emerald-800 rounded-2xl p-6 flex flex-col gap-4">
          <div className="flex items-start gap-4">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center shrink-0">
              <CheckCircle2 size={18} strokeWidth={2.5} className="text-white" />
            </div>
            <div>
              <p className="font-display text-[0.975rem] font-bold text-emerald-800 dark:text-emerald-300">
                Placement Booked!
              </p>
              <p className="text-sm text-emerald-700 dark:text-emerald-400 mt-1">
                Your request has been submitted. The publisher will be in touch soon.
              </p>
            </div>
          </div>

          <button
            onClick={handleUnbook}
            disabled={isPending}
            className={`inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline underline-offset-2 transition-all ${isPending ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'
              }`}
          >
            <RotateCcw size={12} strokeWidth={2} className={isPending ? 'animate-spin' : ''} />
            Remove booking (reset for testing)
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-8 border-t border-zinc-200 dark:border-zinc-800 flex flex-col gap-6">
      <h2 className="font-display text-xl font-bold tracking-tight text-zinc-900 dark:text-white">
        Request This Placement
      </h2>

      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
            Your Company
          </label>
          <div className="bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl px-4 py-3 text-sm text-zinc-600 dark:text-zinc-400">
            {sponsorName}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="booking-message" className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
            Message to Publisher{' '}
            <span className="font-normal text-zinc-500 dark:text-zinc-400">(optional)</span>
          </label>
          <textarea
            id="booking-message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Tell the publisher about your campaign goals…"
            rows={4}
            className="w-full resize-y min-h-25 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-2xl px-4 py-3.5 text-sm focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none transition-all"
          />
        </div>

        {error && (
          <div
            role="alert"
            className="bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-xl p-4 flex items-start gap-3 text-sm text-red-700 dark:text-red-400"
          >
            <AlertCircle size={16} strokeWidth={2} className="mt-0.5 shrink-0" />
            {error}
          </div>
        )}

        <button
          onClick={handleBooking}
          disabled={isPending}
          className="w-full bg-orange-600 cursor-pointer hover:bg-orange-700 disabled:bg-orange-400 text-white font-semibold py-4 px-6 rounded-2xl flex items-center justify-center gap-3 transition-all active:scale-[0.985] disabled:cursor-not-allowed"
        >
          {isPending ? (
            <>
              <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              Booking…
            </>
          ) : (
            <>
              <Send size={16} strokeWidth={2} />
              Book This Placement
            </>
          )}
        </button>
      </div>
    </div>
  );
}