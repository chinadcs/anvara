'use server';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4291';

export interface NewsletterRequestData {
  email: string;
}

export interface NewsletterResponse {
  success: boolean;
  message: string;
}

export async function requestNewsletter(data: NewsletterRequestData): Promise<NewsletterResponse> {
  try {
    const res = await fetch(`${API_URL}/api/newsletters/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Request failed' }));
      return { success: false, message: err.error || 'Failed to submit Newsletter request' };
    }

    const result = await res.json();
    return { success: true, message: result.message };
  } catch {
    return { success: false, message: 'Network error. Please try again.' };
  }
}
