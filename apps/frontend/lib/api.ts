// Simple API client with comprehensive error handling
// Handles error responses, network errors, and edge cases

import { RequestInit } from 'next/dist/server/web/spec-extension/request';
import { Placement, Stats } from './types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4291';
const DEFAULT_TIMEOUT = 30000; // 30 seconds

// Custom error class for API errors
export class APIError extends Error {
  constructor(
    public status: number,
    public statusText: string,
    message: string
  ) {
    super(message);
    this.name = 'APIError';
  }
}

// Helper to parse error responses
async function parseErrorResponse(res: Response): Promise<string> {
  try {
    const data = await res.json();
    // Handle common error response formats
    if (typeof data.error === 'string') return data.error;
    if (typeof data.message === 'string') return data.message;
    if (data.errors && Array.isArray(data.errors) && data.errors.length > 0) {
      return data.errors[0].message || data.errors[0];
    }
  } catch {
    // Response is not JSON, use default message
  }

  return `${res.status} ${res.statusText}`;
}

// Main API function with error handling and timeout
export async function api<T>(endpoint: string, options?: RequestInit): Promise<T> {
  // Create abort controller for timeout
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), DEFAULT_TIMEOUT);

  try {
    const res = await fetch(`${API_URL}${endpoint}`, {
      headers: { 'Content-Type': 'application/json', ...options?.headers },
      ...options,
      signal: controller.signal,
    });

    if (!res.ok) {
      const errorMessage = await parseErrorResponse(res);
      throw new APIError(res.status, res.statusText, errorMessage);
    }

    const contentType = res.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      throw new Error('Invalid response format: expected JSON');
    }

    return res.json();
  } catch (error) {
    // Handle abort/timeout
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new Error('Request timeout: server took too long to respond');
    }

    // Re-throw API errors as-is
    if (error instanceof APIError) {
      throw error;
    }

    // Handle network errors
    if (error instanceof TypeError && error.message.includes('fetch')) {
      throw new Error('Network error: unable to connect to server');
    }

    // Re-throw other errors
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

// Placements
export const getPlacements = () => api<Placement[]>('/api/placements');
export const createPlacement = (data: Omit<Placement, 'id' | 'createdAt' | 'updatedAt'>) =>
  api('/api/placements', { method: 'POST', body: JSON.stringify(data) });

// Dashboard
export const getStats = () => api<Stats>('/api/dashboard/stats');
