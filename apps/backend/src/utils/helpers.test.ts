import { describe, it, expect } from 'vitest';
import {
  getParam,
  formatCurrency,
  calculatePercentChange,
  parsePagination,
  isValidEmail,
  buildFilters,
  clampValue,
  formatDate,
} from './helpers.js';

describe('Helper Functions', () => {
  describe('getParam', () => {
    it('returns string param as is', () => {
      expect(getParam('test-id')).toBe('test-id');
    });

    it('returns first element from array', () => {
      expect(getParam(['test-id', 'other'])).toBe('test-id');
    });

    it('returns undefined for non-string and non-array', () => {
      expect(getParam(123)).toBeUndefined();
      expect(getParam({})).toBeUndefined();
      expect(getParam(null)).toBeUndefined();
    });

    it('returns undefined for empty array', () => {
      expect(getParam([])).toBeUndefined();
    });

    it('returns undefined for array with non-string first element', () => {
      expect(getParam([123, 'test'])).toBeUndefined();
    });
  });

  describe('formatCurrency', () => {
    it('formats amount as USD currency by default', () => {
      const result = formatCurrency(1000);
      expect(result).toContain('1,000');
    });

    it('formats with custom currency', () => {
      const result = formatCurrency(1000, 'EUR');
      expect(result).toMatch(/1[.,]000/);
    });

    it('handles decimal amounts', () => {
      const result = formatCurrency(99.99);
      expect(result).toContain('99.99');
    });

    it('handles zero amount', () => {
      const result = formatCurrency(0);
      expect(result).toContain('0');
    });

    it('handles very large amounts', () => {
      const result = formatCurrency(999999999.99);
      expect(result).toBeTruthy();
      expect(typeof result).toBe('string');
    });

    it('handles very small amounts', () => {
      const result = formatCurrency(0.01);
      expect(result).toContain('0.01');
    });

    it('handles negative amounts', () => {
      const result = formatCurrency(-1000);
      expect(result).toContain('1,000');
    });
  });

  describe('calculatePercentChange', () => {
    it('calculates positive percent change', () => {
      const result = calculatePercentChange(100, 150);
      expect(result).toBe(50);
    });

    it('calculates negative percent change', () => {
      const result = calculatePercentChange(100, 50);
      expect(result).toBe(-50);
    });

    it('handles zero old value with positive new value', () => {
      expect(calculatePercentChange(0, 100)).toBe(100);
    });

    it('handles zero old value with zero new value', () => {
      expect(calculatePercentChange(0, 0)).toBe(0);
    });

    it('handles zero old value with negative new value', () => {
      expect(calculatePercentChange(0, -100)).toBe(0);
    });

    it('calculates no change correctly', () => {
      const result = calculatePercentChange(100, 100);
      expect(result).toBe(0);
    });
  });

  describe('parsePagination', () => {
    it('returns default page and limit', () => {
      const result = parsePagination({ page: '', limit: '' });
      expect(result).toEqual({ page: 1, limit: 10, skip: 0 });
    });

    it('parses valid page and limit', () => {
      const result = parsePagination({ page: '2', limit: '20' });
      expect(result).toEqual({ page: 2, limit: 20, skip: 20 });
    });

    it('calculates skip correctly', () => {
      const result = parsePagination({ page: '3', limit: '10' });
      expect(result.skip).toBe(20);
    });

    it('defaults to page 1 for invalid page', () => {
      const result = parsePagination({ page: 'invalid', limit: '10' });
      expect(result.page).toBe(1);
    });

    it('defaults to limit 10 for invalid limit', () => {
      const result = parsePagination({ page: '1', limit: 'invalid' });
      expect(result.limit).toBe(10);
    });

    it('defaults to page 1 when given zero', () => {
      const result = parsePagination({ page: '0', limit: '10' });
      // parseInt('0') returns 0, which is falsy, so it defaults to 1
      expect(result.page).toBe(1);
    });

    it('parses negative page numbers as provided', () => {
      const result = parsePagination({ page: '-1', limit: '10' });
      expect(result.page).toBe(-1);
    });

    it('handles very large page numbers', () => {
      const result = parsePagination({ page: '999999', limit: '10' });
      expect(result.page).toBe(999999);
    });

    it('handles very large limit', () => {
      const result = parsePagination({ page: '1', limit: '10000' });
      expect(result.limit).toBe(10000);
    });

    it('handles floating point numbers as strings', () => {
      const result = parsePagination({ page: '1.5', limit: '10.9' });
      expect(result.page).toBe(1);
      expect(result.limit).toBe(10);
    });

    it('calculates skip for large page numbers', () => {
      const result = parsePagination({ page: '100', limit: '25' });
      expect(result.skip).toBe(2475);
    });
  });

  describe('isValidEmail', () => {
    it('returns true for valid emails', () => {
      expect(isValidEmail('user@example.com')).toBe(true);
      expect(isValidEmail('test.user@domain.co.uk')).toBe(true);
    });

    it('returns false for invalid emails', () => {
      expect(isValidEmail('invalid')).toBe(false);
      expect(isValidEmail('user@')).toBe(false);
      expect(isValidEmail('@example.com')).toBe(false);
    });

    it('returns false for emails with spaces', () => {
      expect(isValidEmail('user @example.com')).toBe(false);
    });

    it('returns false for empty string', () => {
      expect(isValidEmail('')).toBe(false);
    });

    it('returns false for emails with multiple @ symbols', () => {
      expect(isValidEmail('user@@example.com')).toBe(false);
      expect(isValidEmail('user@test@example.com')).toBe(false);
    });

    it('accepts special characters in local part', () => {
      // The basic regex allows special chars like ! and #
      expect(isValidEmail('user!name@example.com')).toBe(true);
      expect(isValidEmail('user#name@example.com')).toBe(true);
    });

    it('handles emails with numeric parts', () => {
      expect(isValidEmail('user123@example456.com')).toBe(true);
    });

    it('accepts emails with dots in domain', () => {
      // The regex allows dots in domain part
      expect(isValidEmail('.user@example.com')).toBe(true);
      expect(isValidEmail('user@.example.com')).toBe(true);
    });

    it('handles very long emails', () => {
      const longEmail = 'a'.repeat(64) + '@example.com';
      expect(isValidEmail(longEmail)).toBe(true);
    });
  });

  describe('buildFilters', () => {
    it('builds filter object with allowed fields', () => {
      const query = { name: 'John', status: 'active', ignored: 'value' };
      const allowedFields = ['name', 'status'];
      const result = buildFilters(query, allowedFields);

      expect(result).toEqual({ name: 'John', status: 'active' });
    });

    it('ignores fields not in allowedFields', () => {
      const query = { name: 'John', secret: 'password' };
      const result = buildFilters(query, ['name']);

      expect(result).toEqual({ name: 'John' });
      expect(result).not.toHaveProperty('secret');
    });

    it('returns empty object when no allowed fields match', () => {
      const query = { name: 'John' };
      const result = buildFilters(query, ['status']);

      expect(result).toEqual({});
    });

    it('handles empty allowedFields', () => {
      const query = { name: 'John' };
      const result = buildFilters(query, []);

      expect(result).toEqual({});
    });

    it('handles undefined values in query', () => {
      const query: Record<string, string> = { name: 'John' };
      const result = buildFilters(query, ['name', 'status']);

      expect(result).toEqual({ name: 'John' });
    });
  });

  describe('clampValue', () => {
    it('returns value when within range', () => {
      expect(clampValue(5, 0, 10)).toBe(5);
    });

    it('returns min when value is below range', () => {
      expect(clampValue(-5, 0, 10)).toBe(0);
    });

    it('returns max when value is above range', () => {
      expect(clampValue(15, 0, 10)).toBe(10);
    });

    it('handles boundary values', () => {
      expect(clampValue(0, 0, 10)).toBe(0);
      expect(clampValue(10, 0, 10)).toBe(10);
    });

    it('handles negative ranges', () => {
      expect(clampValue(-5, -10, -2)).toBe(-5);
      expect(clampValue(-15, -10, -2)).toBe(-10);
    });
  });

  describe('formatDate', () => {
    it('formats Date object', () => {
      const date = new Date('2026-03-26');
      const result = formatDate(date);
      expect(result).toContain('2026');
      expect(result).toContain('3');
    });

    it('formats string date', () => {
      const result = formatDate('2026-03-26');
      expect(result).toContain('2026');
    });

    it('returns formatted date string', () => {
      const date = new Date('2026-03-26');
      const result = formatDate(date);
      expect(typeof result).toBe('string');
    });

    it('handles current date', () => {
      const today = new Date();
      const result = formatDate(today);
      expect(result).toBeTruthy();
      expect(typeof result).toBe('string');
    });
  });
});
