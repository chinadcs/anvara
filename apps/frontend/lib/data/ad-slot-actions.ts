'use server';

import type { AdSlot } from '@/lib/types';
import { cache } from 'react';

const API_URL = process.env.API_URL || 'http://localhost:4291';

export interface AdSlotWithPublisher extends AdSlot {
  publisher?: {
    id: string;
    name: string;
    website?: string;
  };
}

export const getAdSlots = cache(async (publisherId: string): Promise<AdSlot[]> => {
  const res = await fetch(`${API_URL}/api/ad-slots?publisherId=${publisherId}`, {
    next: { tags: ['ad-slots', `ad-slots-${publisherId}`], revalidate: 60 },
  });
  if (!res.ok) throw new Error(`Failed to fetch ad slots: ${res.status}`);
  return res.json() as Promise<AdSlot[]>;
});

export const getAdSlot = cache(async (id: string): Promise<AdSlotWithPublisher> => {
  const res = await fetch(`${API_URL}/api/ad-slots/${id}`, {
    next: { tags: [`ad-slot-${id}`], revalidate: 60 },
  });
  if (!res.ok) throw new Error(`Failed to fetch ad slot: ${res.status}`);
  return res.json() as Promise<AdSlotWithPublisher>;
});
