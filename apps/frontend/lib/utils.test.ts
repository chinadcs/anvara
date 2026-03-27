import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  formatPrice,
  debounce,
  parseQueryString,
  isClient,
  truncate,
  cn,
  sleep,
  deepClone,
  logger,
  formatRelativeTime,
} from './utils';

describe('Utility Functions', () => {
  describe('formatPrice', () => {
    it('formats price with default locale (en-US)', () => {
      const result = formatPrice(99.99);
      expect(result).toContain('$');
      expect(result).toContain('99.99');
    });

    it('formats price with custom locale', () => {
      const result = formatPrice(100, 'de-DE');
      expect(result).toContain('100');
    });

    it('handles zero price', () => {
      const result = formatPrice(0);
      expect(result).toContain('$');
    });

    it('handles large prices', () => {
      const result = formatPrice(1000000);
      expect(result).toContain('1,000,000');
    });

    it('handles negative prices', () => {
      const result = formatPrice(-50);
      expect(result).toBeTruthy();
      expect(result).toContain('50');
    });

    it('handles NaN by returning $0.00', () => {
      const result = formatPrice(NaN);
      expect(result).toBe('$0.00');
    });

    it('handles Infinity by returning $0.00', () => {
      const result = formatPrice(Infinity);
      expect(result).toBe('$0.00');
    });

    it('handles very small decimal prices', () => {
      const result = formatPrice(0.01);
      expect(result).toContain('0.01');
    });
  });

  describe('debounce', () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    it('delays function execution', () => {
      const mockFn = vi.fn();
      const debouncedFn = debounce(mockFn, 300);

      debouncedFn();
      expect(mockFn).not.toHaveBeenCalled();

      vi.advanceTimersByTime(300);
      expect(mockFn).toHaveBeenCalledOnce();
    });

    it('cancels previous calls when called again', () => {
      const mockFn = vi.fn();
      const debouncedFn = debounce(mockFn, 300);

      debouncedFn();
      vi.advanceTimersByTime(150);
      debouncedFn();
      vi.advanceTimersByTime(150);
      expect(mockFn).not.toHaveBeenCalled();

      vi.advanceTimersByTime(150);
      expect(mockFn).toHaveBeenCalledOnce();
    });

    it('passes arguments to the function', () => {
      const mockFn = vi.fn();
      const debouncedFn = debounce(mockFn, 100);

      debouncedFn('test', 42);
      vi.advanceTimersByTime(100);

      expect(mockFn).toHaveBeenCalledWith('test', 42);
    });

    afterEach(() => {
      vi.useRealTimers();
    });
  });

  describe('parseQueryString', () => {
    it('parses simple query string', () => {
      const result = parseQueryString('foo=bar&baz=qux');
      expect(result).toEqual({ foo: 'bar', baz: 'qux' });
    });

    it('handles empty query string', () => {
      const result = parseQueryString('');
      expect(result).toEqual({});
    });

    it('handles URL-encoded values', () => {
      const result = parseQueryString('name=John%20Doe&email=test%40example.com');
      expect(result.name).toBe('John Doe');
      expect(result.email).toBe('test@example.com');
    });

    it('handles multiple values for same key (uses last value)', () => {
      const result = parseQueryString('id=1&id=2&id=3');
      expect(result.id).toBe('3');
    });
  });

  describe('isClient', () => {
    it('returns true in browser environment', () => {
      expect(isClient).toBe(true);
    });
  });

  describe('truncate', () => {
    it('truncates long text with ellipsis', () => {
      const result = truncate('Hello World', 8);
      expect(result).toBe('Hello...');
    });

    it('does not truncate text shorter than maxLength', () => {
      const result = truncate('Hi', 5);
      expect(result).toBe('Hi');
    });

    it('does not truncate text equal to maxLength', () => {
      const result = truncate('Hello', 5);
      expect(result).toBe('Hello');
    });

    it('handles empty string', () => {
      const result = truncate('', 5);
      expect(result).toBe('');
    });

    it('handles negative maxLength', () => {
      const result = truncate('Hello', -1);
      expect(result).toBe('Hello');
    });

    it('handles very small maxLength (1-3)', () => {
      expect(truncate('Hello', 1)).toBe('H');
      expect(truncate('Hello', 2)).toBe('He');
      expect(truncate('Hello', 3)).toBe('Hel');
    });

    it('handles maxLength exactly 4 (minimum for ellipsis)', () => {
      const result = truncate('Hello', 4);
      expect(result).toHaveLength(4); // 'H' + '...'
    });

    it('handles single character string', () => {
      const result = truncate('A', 10);
      expect(result).toBe('A');
    });

    it('handles very long text', () => {
      const longText = 'a'.repeat(1000);
      const result = truncate(longText, 50);
      expect(result.length).toBe(50);
      expect(result.endsWith('...')).toBe(true);
    });
  });

  describe('cn (className helper)', () => {
    it('combines multiple class names', () => {
      const result = cn('class1', 'class2', 'class3');
      expect(result).toBe('class1 class2 class3');
    });

    it('filters out empty strings', () => {
      const result = cn('class1', '', 'class2');
      expect(result).toBe('class1 class2');
    });

    it('handles single class', () => {
      const result = cn('single-class');
      expect(result).toBe('single-class');
    });

    it('returns empty string when no classes provided', () => {
      const result = cn();
      expect(result).toBe('');
    });

    it('trims and filters falsy values', () => {
      const result = cn('a', '', undefined, 'b');
      expect(result).toBe('a b');
    });
  });

  describe('sleep', () => {
    it('resolves after specified time', async () => {
      vi.useFakeTimers();
      const promise = sleep(100);
      vi.advanceTimersByTime(100);
      await promise;
      expect(true).toBe(true);
      vi.useRealTimers();
    });
  });

  describe('deepClone', () => {
    it('creates a deep copy of an object', () => {
      const original = { a: 1, b: { c: 2 } };
      const cloned = deepClone(original);

      expect(cloned).toEqual(original);
      expect(cloned).not.toBe(original);
      expect(cloned.b).not.toBe(original.b);
    });

    it('handles arrays', () => {
      const original = [1, 2, { a: 3 }];
      const cloned = deepClone(original);

      expect(cloned).toEqual(original);
      expect(cloned).not.toBe(original);
      expect(cloned[2]).not.toBe(original[2]);
    });

    it('handles primitives', () => {
      expect(deepClone(42)).toBe(42);
      expect(deepClone('test')).toBe('test');
      expect(deepClone(true)).toBe(true);
    });

    it('handles null', () => {
      expect(deepClone(null)).toBe(null);
    });

    it('handles Date objects', () => {
      const originalDate = new Date('2024-01-15');
      const clonedDate = deepClone(originalDate);

      expect(clonedDate).toEqual(originalDate);
      expect(clonedDate).not.toBe(originalDate);
      expect(clonedDate instanceof Date).toBe(true);
    });

    it('handles nested arrays with mixed types', () => {
      const original = [1, 'two', { three: 3 }, [4, 5]];
      const cloned = deepClone(original);

      expect(cloned).toEqual(original);
      expect(cloned[2]).not.toBe(original[2]);
      expect(cloned[3]).not.toBe(original[3]);
    });

    it('handles empty objects and arrays', () => {
      expect(deepClone({})).toEqual({});
      expect(deepClone([])).toEqual([]);
    });

    it('handles objects with many nested levels', () => {
      const original = {
        a: { b: { c: { d: { e: 'deep' } } } },
      };
      const cloned = deepClone(original);

      expect(cloned).toEqual(original);
      expect(cloned.a).not.toBe(original.a);
      expect(cloned.a.b).not.toBe(original.a.b);
    });
  });

  describe('logger', () => {
    it('logger object exists and has expected methods', () => {
      expect(logger).toHaveProperty('log');
      expect(logger).toHaveProperty('error');
      expect(logger).toHaveProperty('warn');
      expect(typeof logger.log).toBe('function');
      expect(typeof logger.error).toBe('function');
      expect(typeof logger.warn).toBe('function');
    });

    it('calls logger.log without throwing error in development', () => {
      const envBefore = process.env.NODE_ENV;
      try {
        (process.env as Record<string, string>).NODE_ENV = 'development';

        expect(() => {
          logger.log('test message');
        }).not.toThrow();
      } finally {
        (process.env as Record<string, string | undefined>).NODE_ENV = envBefore;
      }
    });

    it('calls logger.error without throwing error', () => {
      expect(() => {
        logger.error('error msg');
      }).not.toThrow();
    });

    it('calls logger.warn without throwing error', () => {
      expect(() => {
        logger.warn('warning msg');
      }).not.toThrow();
    });
  });

  describe('formatRelativeTime', () => {
    beforeEach(() => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date('2024-03-15'));
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('returns "Today" for current date', () => {
      const result = formatRelativeTime('2024-03-15');
      expect(result).toBe('Today');
    });

    it('returns "Yesterday" for previous day', () => {
      const result = formatRelativeTime('2024-03-14');
      expect(result).toBe('Yesterday');
    });

    it('returns days count for dates within last week', () => {
      const result = formatRelativeTime('2024-03-10');
      expect(result).toBe('5 days ago');
    });

    it('returns formatted date for older dates', () => {
      const result = formatRelativeTime('2024-02-15');
      expect(result).toBeTruthy();
      expect(result).not.toBe('Today');
      expect(result).not.toMatch(/days ago/);
    });

    it('handles Date objects', () => {
      const date = new Date('2024-03-15');
      const result = formatRelativeTime(date);
      expect(result).toBe('Today');
    });

    it('handles future dates', () => {
      const result = formatRelativeTime('2024-03-16');
      expect(result).toBe('In the future');
    });

    it('handles invalid date strings', () => {
      const result = formatRelativeTime('invalid-date');
      expect(result).toBe('Unknown date');
    });

    it('handles very old dates (more than a year)', () => {
      const result = formatRelativeTime('2020-01-01');
      expect(result).toBeTruthy();
      expect(result).not.toMatch(/ago/);
    });

    it('handles week boundaries', () => {
      const result = formatRelativeTime('2024-03-08'); // 7 days ago
      expect(result).toContain('week');
    });

    it('handles multiple weeks ago', () => {
      const result = formatRelativeTime('2024-02-22'); // ~21 days ago
      expect(result).toMatch(/week/);
    });
  });
});
