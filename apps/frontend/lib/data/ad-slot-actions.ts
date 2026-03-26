'use server';

import type { AdSlot } from '@/lib/types';
import { revalidateTag } from 'next/cache';
import { cookies } from 'next/headers';
import { cache } from 'react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4291';

async function authHeaders(): Promise<Record<string, string>> {
  const cookieStore = await cookies();
  return { Cookie: cookieStore.toString() };
}

export const getAdSlotsFromPublisher = cache(async (publisherId: string): Promise<AdSlot[]> => {
  const res = await fetch(`${API_URL}/api/ad-slots?publisherId=${publisherId}`, {
    headers: await authHeaders(),
    next: { tags: ['ad-slots', `ad-slots-${publisherId}`], revalidate: 60 },
  });
  if (!res.ok) throw new Error(`Failed to fetch ad slots from publisher: ${res.status}`);
  return res.json() as Promise<AdSlot[]>;
});

export const getAdSlots = cache(async (publisherId?: string): Promise<AdSlot[]> => {
  const res = await fetch(
    `${API_URL}/api/ad-slots${publisherId ? `?publisherId=${publisherId}` : ''}`,
    {
      headers: await authHeaders(),
      next: { tags: ['ad-slots'], revalidate: 60 },
    }
  );
  if (!res.ok) throw new Error(`Failed to fetch ad slots: ${res.status}`);
  return res.json() as Promise<AdSlot[]>;
});

export const getAdSlot = cache(async (id: string): Promise<AdSlotWithPublisher> => {
  const res = await fetch(`${API_URL}/api/ad-slots/${id}`, {
    headers: await authHeaders(),
    next: { tags: [`ad-slot-${id}`], revalidate: 60 },
  });
  if (!res.ok) throw new Error(`Failed to fetch ad slot: ${res.status}`);
  return res.json() as Promise<AdSlotWithPublisher>;
});

export const bookAdSlot = async (
  adSlotId: string,
  sponsorId: string,
  message?: string
): Promise<{ success: boolean; error?: string }> => {
  try {
    const res = await fetch(`${API_URL}/api/ad-slots/${adSlotId}/book`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(await authHeaders()) },
      body: JSON.stringify({ sponsorId, message: message || undefined }),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      return {
        success: false,
        error: (data as { error?: string }).error || 'Failed to book placement',
      };
    }
  } catch {
    return { success: false, error: 'Unexpected error' };
  }

  revalidateTag(`ad-slot-${adSlotId}`, { expire: 0 });
  revalidateTag('ad-slots', { expire: 0 });
  return { success: true };
};

export const unbookAdSlot = async (
  adSlotId: string
): Promise<{ success: boolean; error?: string }> => {
  try {
    const res = await fetch(`${API_URL}/api/ad-slots/${adSlotId}/unbook`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });

    if (!res.ok) {
      return { success: false, error: 'Failed to reset booking' };
    }
  } catch {
    return { success: false, error: 'Unexpected error' };
  }

  revalidateTag(`ad-slot-${adSlotId}`, { expire: 0 });
  revalidateTag('ad-slots', { expire: 0 });
  return { success: true };
};

export interface AdSlotWithPublisher extends AdSlot {
  publisher?: {
    id: string;
    name: string;
    website?: string;
  };
}
