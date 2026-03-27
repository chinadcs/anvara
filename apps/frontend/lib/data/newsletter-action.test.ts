import { describe, it, expect, beforeEach, vi } from 'vitest';
import { requestNewsletter } from './newsletter-action';

const mockFetch = vi.fn();
global.fetch = mockFetch;

describe('Newsletter Action', () => {
  beforeEach(() => {
    mockFetch.mockClear();
  });

  describe('requestNewsletter', () => {
    it('successfully subscribes email', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ message: 'Subscribed successfully' }),
      });

      const result = await requestNewsletter({ email: 'test@example.com' });

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/newsletters'),
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({ email: 'test@example.com' }),
        })
      );
      expect(result.success).toBe(true);
    });

    it('returns error on failed subscription', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        json: async () => ({ error: 'Invalid email' }),
      });

      const result = await requestNewsletter({ email: 'invalid' });

      expect(result.success).toBe(false);
      expect(result.message).toBeDefined();
    });

    it('handles network error', async () => {
      mockFetch.mockRejectedValueOnce(new Error('Network error'));

      const result = await requestNewsletter({ email: 'test@example.com' });

      expect(result.success).toBe(false);
      expect(result.message).toContain('Network error');
    });

    it('handles non-JSON response', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        json: async () => {
          throw new Error('Invalid JSON');
        },
      });

      const result = await requestNewsletter({ email: 'test@example.com' });

      expect(result.success).toBe(false);
    });

    it('includes content-type header', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ message: 'Success' }),
      });

      await requestNewsletter({ email: 'test@example.com' });

      expect(mockFetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
          }),
        })
      );
    });
  });
});
