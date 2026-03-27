'use server';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4291';

export interface QuoteRequestData {
  adSlotId: string;
  email: string;
  companyName: string;
  phone?: string;
  budget: string;
  goals: string;
  timeline: string;
  requirements?: string;
}

export interface QuoteResponse {
  success: boolean;
  quoteId?: string;
  error?: string;
}

export async function requestQuote(data: QuoteRequestData): Promise<QuoteResponse> {
  try {
    const res = await fetch(`${API_URL}/api/quotes/request`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Request failed' }));
      return { success: false, error: err.error || 'Failed to submit quote request' };
    }

    const result = await res.json();
    return { success: true, quoteId: result.quoteId };
  } catch {
    return { success: false, error: 'Network error. Please try again.' };
  }
}
