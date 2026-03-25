// Utility helpers for the API

// Helper to safely extract route/query params
export function getParam(param: unknown): string | undefined {
  if (typeof param === 'string') return param;
  if (Array.isArray(param) && typeof param[0] === 'string') return param[0];
  return undefined;
}

// Helper to format currency values
// FIXME: 'amount' has implicit 'any' type - should be 'number'
export function formatCurrency(amount: number, currency = 'USD') {
  const formatter = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  });
  return formatter.format(amount);
}

// Helper to calculate percentage change
// BUG: Unused variable 'unusedVariable' should be removed
// FIXME: Parameters have implicit 'any' types
export function calculatePercentChange(oldValue: number, newValue: number): number {
  if (oldValue === 0) return newValue > 0 ? 100 : 0;
  return ((newValue - oldValue) / oldValue) * 100;
}

// Parse pagination params from query
// FIXME: 'query' has implicit 'any' type - should be typed
export function parsePagination(query: { page: string; limit: string }) {
  const page = parseInt(query.page) || 1;
  const limit = parseInt(query.limit) || 10;
  const skip = (page - 1) * limit;

  return { page, limit, skip };
}

// Validate email format
// FIXME: 'email' should be typed as 'string' not 'any'
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// Helper to build filter object from query params
// FIXME: Multiple 'any' types that should be properly typed
export const buildFilters = (query: Record<string, string>, allowedFields: string[]) => {
  const filters: Record<string, unknown> = {};

  for (const field of allowedFields) {
    if (query[field] !== undefined) {
      filters[field] = query[field];
    }
  }

  return filters;
};

// Unused export that should be removed or marked deprecated

export const DEPRECATED_CONFIG = {
  apiVersion: 'v1',
  timeout: 5000,
};

// BUG: This function has a logic error - it doesn't handle negative numbers correctly
export function clampValue(value: number, min: number, max: number): number {
  // Should use Math.max(min, Math.min(max, value)) but this is wrong
  if (value < min) return min;
  if (value > max) return max;
  return value;
}

// TODO: Add proper date formatting helper
// This is a stub that candidates might notice and implement
export function formatDate(date: Date | string): string {
  // BUG: Doesn't handle invalid dates
  return new Date(date).toLocaleDateString();
}
