'use server';

import { logger } from '@/lib/utils';
import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4291';

interface ActionState {
  success?: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
}

async function authHeaders(): Promise<Record<string, string>> {
  const cookieStore = await cookies();
  return { 'Content-Type': 'application/json', Cookie: cookieStore.toString() };
}

export async function createCampaign(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const name = formData.get('name') as string | null;
  const description = formData.get('description') as string | null;
  const budget = formData.get('budget') as string | null;
  const cpmRate = formData.get('cpmRate') as string | null;
  const cpcRate = formData.get('cpcRate') as string | null;
  const startDate = formData.get('startDate') as string | null;
  const endDate = formData.get('endDate') as string | null;

  const fieldErrors: Record<string, string> = {};
  if (!name || name.trim().length === 0) {
    fieldErrors.name = 'Name is required';
  }
  if (!budget || isNaN(Number(budget)) || Number(budget) <= 0) {
    fieldErrors.budget = 'Valid budget is required';
  }
  if (!startDate) {
    fieldErrors.startDate = 'Start date is required';
  }
  if (!endDate) {
    fieldErrors.endDate = 'End date is required';
  }
  if (startDate && endDate && new Date(startDate) >= new Date(endDate)) {
    fieldErrors.endDate = 'End date must be after start date';
  }
  if (Object.keys(fieldErrors).length > 0) return { fieldErrors };

  let res: Response;
  try {
    res = await fetch(`${API_URL}/api/campaigns`, {
      method: 'POST',
      headers: await authHeaders(),
      body: JSON.stringify({
        name: name!.trim(),
        description: description?.trim() || null,
        budget: Number(budget),
        cpmRate: cpmRate ? Number(cpmRate) : null,
        cpcRate: cpcRate ? Number(cpcRate) : null,
        startDate,
        endDate,
      }),
    });
  } catch (error) {
    logger.error('Error creating campaign:', error);
    return { error: 'Network error. Please try again.' };
  }

  if (res.status === 401) redirect('/login');

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    return { error: (data as { error?: string }).error || 'Failed to create campaign' };
  }

  revalidatePath('/dashboard/sponsor');
  return { success: true };
}

export async function updateCampaign(
  id: string,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const name = formData.get('name') as string | null;
  const description = formData.get('description') as string | null;
  const budget = formData.get('budget') as string | null;
  const cpmRate = formData.get('cpmRate') as string | null;
  const cpcRate = formData.get('cpcRate') as string | null;
  const startDate = formData.get('startDate') as string | null;
  const endDate = formData.get('endDate') as string | null;
  const status = formData.get('status') as string | null;

  const fieldErrors: Record<string, string> = {};
  if (!name || name.trim().length === 0) {
    fieldErrors.name = 'Name is required';
  }
  if (!budget || isNaN(Number(budget)) || Number(budget) <= 0) {
    fieldErrors.budget = 'Valid budget is required';
  }
  if (!startDate) {
    fieldErrors.startDate = 'Start date is required';
  }
  if (!endDate) {
    fieldErrors.endDate = 'End date is required';
  }
  if (startDate && endDate && new Date(startDate) >= new Date(endDate)) {
    fieldErrors.endDate = 'End date must be after start date';
  }
  if (Object.keys(fieldErrors).length > 0) return { fieldErrors };

  let res: Response;
  try {
    res = await fetch(`${API_URL}/api/campaigns/${id}`, {
      method: 'PUT',
      headers: await authHeaders(),
      body: JSON.stringify({
        name: name!.trim(),
        description: description?.trim() || null,
        budget: Number(budget),
        cpmRate: cpmRate ? Number(cpmRate) : null,
        cpcRate: cpcRate ? Number(cpcRate) : null,
        startDate,
        endDate,
        status,
      }),
    });
  } catch (error) {
    logger.error('Error updating campaign:', error);
    return { error: 'Network error. Please try again.' };
  }

  if (res.status === 401) redirect('/login');

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    return { error: (data as { error?: string }).error || 'Failed to update campaign' };
  }

  revalidatePath('/dashboard/sponsor');
  return { success: true };
}

export async function deleteCampaign(formData: FormData): Promise<ActionState> {
  const id = formData.get('id') as string | null;
  if (!id) return { error: 'Campaign ID is required' };

  let res: Response;
  try {
    res = await fetch(`${API_URL}/api/campaigns/${id}`, {
      method: 'DELETE',
      headers: await authHeaders(),
    });
  } catch (error) {
    logger.error('Error deleting campaign:', error);
    return { error: 'Network error. Please try again.' };
  }

  if (res.status === 401) redirect('/login');

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    return { error: (data as { error?: string }).error || 'Failed to delete campaign' };
  }

  revalidatePath('/dashboard/sponsor');
  return { success: true };
}

export async function updateCampaignStatus(
  id: string,
  status: 'ACTIVE' | 'PAUSED' | 'COMPLETED'
): Promise<ActionState> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}/api/campaigns/${id}`, {
      method: 'PUT',
      headers: await authHeaders(),
      body: JSON.stringify({ status }),
    });
  } catch (error) {
    logger.error('Error updating campaign status:', error);
    return { error: 'Network error. Please try again.' };
  }

  if (res.status === 401) redirect('/login');

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    return { error: (data as { error?: string }).error || 'Failed to update campaign status' };
  }

  revalidatePath('/dashboard/sponsor');
  return { success: true };
}
