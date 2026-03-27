// Frontend utility functions

// Format a price for display
// Handles negative numbers, very large numbers, and edge cases
export function formatPrice(price: number, locale = 'en-US') {
  // Handle edge cases
  if (!Number.isFinite(price)) {
    return '$0.00';
  }

  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: 'USD',
    }).format(price);
  } catch {
    // Fallback for unsupported locales
    return `$${price.toFixed(2)}`;
  }
}

// Debounce function for search inputs
// Handles edge cases like zero/negative delay
export function debounce<T extends (...args: unknown[]) => unknown>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  // Ensure delay is non-negative
  const safeDelay = Math.max(0, delay);
  let timeoutId: ReturnType<typeof setTimeout> | null = null;

  return (...args: Parameters<T>) => {
    if (timeoutId !== null) {
      clearTimeout(timeoutId);
    }
    timeoutId = setTimeout(() => fn(...args), safeDelay);
  };
}

// Parse query string parameters
// FIXME: Return type uses 'any' - should be Record<string, string>
export function parseQueryString(queryString: string): Record<string, string> {
  const params: Record<string, string> = {};
  const searchParams = new URLSearchParams(queryString);

  searchParams.forEach((value, key) => {
    params[key] = value;
  });

  return params;
}

// Check if we're running on the client side
export const isClient = typeof window !== 'undefined';

// Truncate text with ellipsis
// Handles edge cases: negative maxLength, very small maxLength, empty strings
export function truncate(text: string, maxLength: number): string {
  // Handle edge cases
  if (!text || text.length === 0) return text;
  if (maxLength < 0) return text;
  if (maxLength === 0) return '...';

  if (text.length <= maxLength) return text;

  // For very small maxLength (1-2), just truncate without ellipsis padding
  if (maxLength <= 3) return text.slice(0, maxLength);

  return text.slice(0, Math.max(0, maxLength - 3)) + '...';
}

// Class name helper (simple cn alternative)
// FIXME: 'classes' should be typed more strictly
export function cn(...classes: string[]): string {
  return classes.filter(Boolean).join(' ');
}

// Sleep utility for testing/debugging
export const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

// Deep clone an object
// Handles most types but has limitations with functions, symbols, and circular refs
export function deepClone<T>(obj: T): T {
  // Handle primitive types
  if (obj === null || typeof obj !== 'object') {
    return obj;
  }

  // Handle Date
  if (obj instanceof Date) {
    return new Date(obj.getTime()) as unknown as T;
  }

  // Handle Array
  if (Array.isArray(obj)) {
    const arr: unknown[] = [];
    for (let i = 0; i < obj.length; i++) {
      arr[i] = deepClone(obj[i]);
    }
    return arr as unknown as T;
  }

  // Handle plain objects
  if (obj.constructor === Object) {
    const cloned: Record<string, unknown> = {};
    for (const key in obj) {
      if (Object.prototype.hasOwnProperty.call(obj, key)) {
        cloned[key] = deepClone((obj as Record<string, unknown>)[key]);
      }
    }
    return cloned as unknown as T;
  }

  // For other types, return as-is (handles functions, symbols, etc.)
  return obj;
}

// Logger that only logs in development
const { log, error, warn } = console;

export const logger = {
  log: (...args: unknown[]) => {
    if (process.env.NODE_ENV === 'development') {
      log('[App]', ...args);
    }
  },
  error: (...args: unknown[]) => {
    error('[App Error]', ...args);
  },
  warn: (...args: unknown[]) => {
    warn('[App Warning]', ...args);
  },
};

// Format relative time from a date
// Handles edge cases: invalid dates, future dates, timezones
export function formatRelativeTime(date: Date | string): string {
  const now = new Date();
  const then = new Date(date);

  // Handle invalid dates
  if (isNaN(then.getTime())) {
    return 'Unknown date';
  }

  const diff = now.getTime() - then.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  // Handle future dates
  if (days < 0) {
    return 'In the future';
  }

  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  if (days < 365) {
    const weeks = Math.floor(days / 7);
    if (weeks === 1) return '1 week ago';
    if (weeks < 52) return `${weeks} weeks ago`;
  }

  return then.toLocaleDateString();
}
