'use server';

import type { Campaign } from '@/lib/types';
import { cache } from 'react';

const API_URL = process.env.API_URL || 'http://localhost:4291';

export const getCampaigns = cache(async (sponsorId: string): Promise<Campaign[]> => {
  const res = await fetch(`${API_URL}/api/campaigns?sponsorId=${sponsorId}`, {
    next: { tags: ['campaigns', `campaigns-${sponsorId}`], revalidate: 60 },
  });
  if (!res.ok) throw new Error(`Failed to fetch campaigns: ${res.status}`);
  return res.json() as Promise<Campaign[]>;
});
