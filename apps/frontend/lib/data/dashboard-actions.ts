'use server';

import type { Placement, PublisherStats, SponsorStats } from '@/lib/types';
import { cookies } from 'next/headers';
import { cache } from 'react';

const API_URL = process.env.API_URL || 'http://localhost:4291';

async function authHeaders(): Promise<Record<string, string>> {
  const cookieStore = await cookies();
  return { Cookie: cookieStore.toString() };
}

export const getPublisherStats = cache(async (): Promise<PublisherStats> => {
  const res = await fetch(`${API_URL}/api/dashboard/stats`, {
    headers: await authHeaders(),
    next: { tags: ['dashboard-stats'], revalidate: 60 },
  });
  if (!res.ok) throw new Error(`Failed to fetch publisher stats: ${res.status}`);
  return res.json() as Promise<PublisherStats>;
});

export const getSponsorStats = cache(async (): Promise<SponsorStats> => {
  const res = await fetch(`${API_URL}/api/dashboard/stats`, {
    headers: await authHeaders(),
    next: { tags: ['dashboard-stats'], revalidate: 60 },
  });
  if (!res.ok) throw new Error(`Failed to fetch sponsor stats: ${res.status}`);
  return res.json() as Promise<SponsorStats>;
});

export const getPublisherPlacements = cache(async (): Promise<Placement[]> => {
  const res = await fetch(`${API_URL}/api/placements`, {
    headers: await authHeaders(),
    next: { tags: ['placements'], revalidate: 60 },
  });
  if (!res.ok) throw new Error(`Failed to fetch placements: ${res.status}`);
  return res.json() as Promise<Placement[]>;
});
