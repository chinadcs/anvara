'use server';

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

export async function createAdSlot(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const name = formData.get('name') as string | null;
  const description = formData.get('description') as string | null;
  const basePrice = formData.get('basePrice') as string | null;
  const type = formData.get('type') as string | null;

  const fieldErrors: Record<string, string> = {};
  if (!name || name.trim().length === 0) {
    fieldErrors.name = 'Name is required';
  }
  if (!basePrice || isNaN(Number(basePrice)) || Number(basePrice) <= 0) {
    fieldErrors.basePrice = 'Valid price is required';
  }
  if (!type) {
    fieldErrors.type = 'Type is required';
  }
  if (Object.keys(fieldErrors).length > 0) return { fieldErrors };

  let res: Response;
  try {
    res = await fetch(`${API_URL}/api/ad-slots`, {
      method: 'POST',
      headers: await authHeaders(),
      body: JSON.stringify({
        name: name!.trim(),
        description: description?.trim() || null,
        basePrice: parseFloat(basePrice!),
        type,
      }),
    });
  } catch {
    return { error: 'Network error. Please try again.' };
  }

  if (res.status === 401) redirect('/login');

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    return { error: (data as { error?: string }).error || 'Failed to create ad slot' };
  }

  revalidatePath('/dashboard/publisher');
  return { success: true };
}

export async function updateAdSlot(
  id: string,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  if (!id) return { error: 'Ad slot ID is required' };

  const name = formData.get('name') as string | null;
  const description = formData.get('description') as string | null;
  const basePrice = formData.get('basePrice') as string | null;
  const type = formData.get('type') as string | null;

  const fieldErrors: Record<string, string> = {};
  if (!name || name.trim().length === 0) {
    fieldErrors.name = 'Name is required';
  }
  if (!basePrice || isNaN(Number(basePrice)) || Number(basePrice) <= 0) {
    fieldErrors.basePrice = 'Valid price is required';
  }
  if (!type) {
    fieldErrors.type = 'Type is required';
  }
  if (Object.keys(fieldErrors).length > 0) return { fieldErrors };

  let res: Response;
  try {
    res = await fetch(`${API_URL}/api/ad-slots/${id}`, {
      method: 'PUT',
      headers: await authHeaders(),
      body: JSON.stringify({
        name: name!.trim(),
        description: description?.trim() || null,
        basePrice: parseFloat(basePrice!),
        type,
      }),
    });
  } catch {
    return { error: 'Network error. Please try again.' };
  }

  if (res.status === 401) redirect('/login');

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    return { error: (data as { error?: string }).error || 'Failed to update ad slot' };
  }

  revalidatePath('/dashboard/publisher');
  return { success: true };
}

export async function deleteAdSlot(formData: FormData): Promise<ActionState> {
  const id = formData.get('id') as string | null;
  if (!id) return { error: 'Ad slot ID is required' };

  let res: Response;
  try {
    res = await fetch(`${API_URL}/api/ad-slots/${id}`, {
      method: 'DELETE',
      headers: await authHeaders(),
    });
  } catch {
    return { error: 'Network error. Please try again.' };
  }

  if (res.status === 401) redirect('/login');

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    return { error: (data as { error?: string }).error || 'Failed to delete ad slot' };
  }

  revalidatePath('/dashboard/publisher');
  return { success: true };
}
