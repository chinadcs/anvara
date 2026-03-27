'use server';

import type { Placement } from '@/lib/types';
import { cookies } from 'next/headers';
import { cache } from 'react';

const API_URL = process.env.API_URL || 'http://localhost:4291';

async function authHeaders(): Promise<Record<string, string>> {
  const cookieStore = await cookies();
  return { Cookie: cookieStore.toString() };
}

export const getPlacements = cache(async (): Promise<Placement[]> => {
  const res = await fetch(`${API_URL}/api/placements`, {
    headers: await authHeaders(),
    next: { tags: ['placements'], revalidate: 60 },
  });
  if (!res.ok) throw new Error(`Failed to fetch placements: ${res.status}`);
  return res.json() as Promise<Placement[]>;
});
