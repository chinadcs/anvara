import { describe, it, expect, beforeEach, vi } from 'vitest';
import { requestQuote } from './quote-actions';

const mockFetch = vi.fn();
global.fetch = mockFetch;

describe('Quote Actions', () => {
  beforeEach(() => {
    mockFetch.mockClear();
  });

  describe('requestQuote', () => {
    const mockQuoteData = {
      adSlotId: 'slot-1',
      email: 'test@example.com',
      companyName: 'Test Company',
      phone: '555-1234',
      budget: '10k-50k',
      goals: 'Reach a targeted tech audience',
      timeline: 'ASAP',
      requirements: 'Premium placement',
    };

    it('successfully submits quote request', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ quoteId: 'quote-123' }),
      });

      const result = await requestQuote(mockQuoteData);

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/quotes/request'),
        expect.objectContaining({
          method: 'POST',
        })
      );
      expect(result.success).toBe(true);
      expect(result.quoteId).toBe('quote-123');
    });

    it('returns error on failed submission', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        json: async () => ({ error: 'Invalid data' }),
      });

      const result = await requestQuote(mockQuoteData);

      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });

    it('handles network error', async () => {
      mockFetch.mockRejectedValueOnce(new Error('Network error'));

      const result = await requestQuote(mockQuoteData);

      expect(result.success).toBe(false);
      expect(result.error).toContain('Network error');
    });

    it('sends all required fields', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ quoteId: 'quote-123' }),
      });

      await requestQuote(mockQuoteData);

      const callArgs = mockFetch.mock.calls[0];
      const body = JSON.parse(callArgs[1].body);

      expect(body.adSlotId).toBe('slot-1');
      expect(body.email).toBe('test@example.com');
      expect(body.companyName).toBe('Test Company');
      expect(body.budget).toBe('10k-50k');
      expect(body.goals).toBe('Reach a targeted tech audience');
      expect(body.timeline).toBe('ASAP');
    });

    it('sends optional phone field', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ quoteId: 'quote-123' }),
      });

      await requestQuote(mockQuoteData);

      const callArgs = mockFetch.mock.calls[0];
      const body = JSON.parse(callArgs[1].body);

      expect(body.phone).toBe('555-1234');
    });

    it('handles response without quoteId on success', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({}),
      });

      const result = await requestQuote(mockQuoteData);

      expect(result.success).toBe(true);
    });
  });
});
