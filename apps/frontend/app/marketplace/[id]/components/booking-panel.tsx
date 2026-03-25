'use client';

import { bookAdSlot, unbookAdSlot } from '@/lib/data/ad-slot-actions';
import { useState, useTransition } from 'react';

interface BookingPanelProps {
  adSlotId: string;
  sponsorId: string;
  sponsorName: string;
}

export function BookingPanel({ adSlotId, sponsorId, sponsorName }: BookingPanelProps) {
  const [message, setMessage] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleBooking = () => {
    setError(null);
    startTransition(async () => {
      const result = await bookAdSlot(adSlotId, sponsorId, message || undefined);
      if (result.success) {
        setBookingSuccess(true);
      } else {
        setError(result.error ?? 'Failed to book placement');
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
      } else {
        setError(result.error ?? 'Failed to reset booking');
      }
    });
  };

  if (bookingSuccess) {
    return (
      <div className="mt-6 rounded-lg border border-green-200 bg-green-50 p-4">
        <h3 className="font-semibold text-green-800">Placement Booked!</h3>
        <p className="mt-1 text-sm text-green-700">
          Your request has been submitted. The publisher will be in touch soon.
        </p>
        <button
          onClick={handleUnbook}
          disabled={isPending}
          className="mt-3 text-sm text-green-700 underline hover:text-green-800"
        >
          Remove Booking (reset for testing)
        </button>
      </div>
    );
  }

  return (
    <div className="mt-6 border-t border-[--color-border] pt-6">
      <h2 className="mb-4 text-lg font-semibold">Request This Placement</h2>
      <div className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-[--color-muted]">
            Your Company
          </label>
          <p className="text-[--color-foreground]">{sponsorName}</p>
        </div>
        <div>
          <label htmlFor="message" className="mb-1 block text-sm font-medium text-[--color-muted]">
            Message to Publisher (optional)
          </label>
          <textarea
            id="message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Tell the publisher about your campaign goals..."
            className="w-full rounded-lg border border-[--color-border] bg-[--color-background] px-3 py-2 text-[--color-foreground] placeholder:text-[--color-muted] focus:border-[--color-primary] focus:outline-none focus:ring-1 focus:ring-[--color-primary]"
            rows={3}
          />
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          onClick={handleBooking}
          disabled={isPending}
          className="w-full rounded-lg bg-[--color-primary] px-4 py-3 font-semibold text-white transition-colors hover:opacity-90 disabled:opacity-50"
        >
          {isPending ? 'Booking...' : 'Book This Placement'}
        </button>
      </div>
    </div>
  );
}
