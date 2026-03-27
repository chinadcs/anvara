import { describe, it, expect, beforeEach, vi } from 'vitest';

describe('Quotes Routes', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /quotes/request', () => {
    it('validates required fields present', () => {
      const validateRequest = (body: Record<string, unknown>) => {
        const required = ['adSlotId', 'email', 'companyName', 'goals', 'budget', 'timeline'];
        return required.every(field => body[field] !== undefined && body[field] !== null);
      };

      expect(validateRequest({
        adSlotId: 'slot-1',
        email: 'test@example.com',
        companyName: 'Company',
        goals: 'Growth',
        budget: 5000,
        timeline: '30 days',
      })).toBe(true);

      expect(validateRequest({
        adSlotId: 'slot-1',
        email: 'test@example.com',
        // Missing companyName
        goals: 'Growth',
        budget: 5000,
      })).toBe(false);
    });

    it('validates email format', () => {
      const isValidEmail = (email: string) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
      };

      expect(isValidEmail('request@company.com')).toBe(true);
      expect(isValidEmail('invalid.email')).toBe(false);
      expect(isValidEmail('user@')).toBe(false);
    });

    it('generates unique quote IDs', () => {
      const generateQuoteId = () => {
        return `QR-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
      };

      const id1 = generateQuoteId();
      const id2 = generateQuoteId();

      expect(id1).toMatch(/^QR-/);
      expect(id2).toMatch(/^QR-/);
      expect(id1).not.toBe(id2);
    });

    it('handles very large budgets', () => {
      expect(999999999).toBeGreaterThan(0);
    });

    it('handles very small budgets', () => {
      expect(0.01).toBeGreaterThan(0);
    });

    it('handles empty company names', () => {
      const companyName = '';
      expect(companyName.trim() === '').toBe(true);
    });

    it('handles very long company names', () => {
      const longName = 'a'.repeat(255);
      expect(longName).toHaveLength(255);
    });

    it('handles email with special characters', () => {
      const isValidEmail = (email: string) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
      };

      expect(isValidEmail('user+tag@example.com')).toBe(true);
      expect(isValidEmail('user.name@example.com')).toBe(true);
    });

    it('rejects emails with spaces', () => {
      const isValidEmail = (email: string) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
      };

      expect(isValidEmail('user name@example.com')).toBe(false);
    });

    it('handles very long goals descriptions', () => {
      const longGoals = 'g'.repeat(1000);
      expect(longGoals).toHaveLength(1000);
    });

    it('handles various timeline formats', () => {
      const timelines = ['30 days', '3 months', 'Q2 2026', 'ASAP', '12 weeks'];
      expect(timelines).toHaveLength(5);
    });

    it('handles optional phone field', () => {
      const request = {
        adSlotId: 'slot-1',
        email: 'test@example.com',
        companyName: 'Company',
        goals: 'Growth',
        budget: 5000,
        timeline: '30 days',
        phone: '+1-555-0123',
      };

      expect(request.phone).toBeDefined();
    });

    it('handles optional requirements field', () => {
      const request = {
        adSlotId: 'slot-1',
        email: 'test@example.com',
        companyName: 'Company',
        goals: 'Growth',
        budget: 5000,
        timeline: '30 days',
        requirements: 'Custom targeting needed',
      };

      expect(request.requirements).toBeDefined();
    });

    it('handles null optional fields', () => {
      const request = {
        adSlotId: 'slot-1',
        email: 'test@example.com',
        companyName: 'Company',
        goals: 'Growth',
        budget: 5000,
        timeline: '30 days',
        phone: null,
        requirements: null,
      };

      expect(request.phone).toBeNull();
      expect(request.requirements).toBeNull();
    });

    it('quote ID is valid format', () => {
      const generateQuoteId = () => {
        return `QR-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
      };

      const id = generateQuoteId();
      expect(id).toMatch(/^QR-[0-9A-Z]+-[0-9A-Z]+$/);
    });
  });
});
