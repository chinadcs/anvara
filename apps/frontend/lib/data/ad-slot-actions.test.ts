import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  bookAdSlot,
  getAdSlot,
  getAdSlots,
  getAdSlotsFromPublisher,
  unbookAdSlot,
} from './ad-slot-actions';

const mockFetch = vi.fn();
global.fetch = mockFetch;

// Mock Next.js modules
vi.mock('next/cache', () => ({
  revalidateTag: vi.fn(),
}));

vi.mock('next/headers', () => ({
  cookies: vi.fn().mockResolvedValue({
    toString: () => 'session=token123',
  }),
}));

vi.mock('react', async () => {
  const actual = await vi.importActual('react');
  return {
    ...actual,
    cache: (fn: () => unknown) => fn,
  };
});

describe('Ad Slot Actions', () => {
  beforeEach(() => {
    mockFetch.mockClear();
  });

  describe('getAdSlots', () => {
    it('fetches all ad slots', async () => {
      const mockAdSlots = [
        { id: '1', name: 'Slot 1', publisherId: 'pub1' },
        { id: '2', name: 'Slot 2', publisherId: 'pub2' },
      ];
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockAdSlots,
      });

      const result = await getAdSlots();

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/ad-slots'),
        expect.objectContaining({
          headers: expect.any(Object),
          next: expect.any(Object),
        })
      );
      expect(result).toEqual(mockAdSlots);
    });

    it('fetches ad slots for specific publisher', async () => {
      const mockAdSlots = [{ id: '1', name: 'Slot 1', publisherId: 'pub1' }];
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockAdSlots,
      });

      const result = await getAdSlots('pub1');

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('publisherId=pub1'),
        expect.any(Object)
      );
      expect(result).toEqual(mockAdSlots);
    });

    it('throws error when fetch fails', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
      });

      await expect(getAdSlots()).rejects.toThrow('Failed to fetch ad slots');
    });

    it('sets revalidate tags', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => [],
      });

      await getAdSlots();

      expect(mockFetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          next: expect.objectContaining({
            tags: ['ad-slots'],
            revalidate: 60,
          }),
        })
      );
    });
  });

  describe('getAdSlotsFromPublisher', () => {
    it('fetches ad slots for a specific publisher', async () => {
      const mockAdSlots = [{ id: '1', name: 'Slot 1', publisherId: 'pub1' }];
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockAdSlots,
      });

      const result = await getAdSlotsFromPublisher('pub1');

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('publisherId=pub1'),
        expect.any(Object)
      );
      expect(result).toEqual(mockAdSlots);
    });

    it('includes publisher-specific revalidate tags', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => [],
      });

      await getAdSlotsFromPublisher('pub1');

      expect(mockFetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          next: expect.objectContaining({
            tags: ['ad-slots', 'ad-slots-pub1'],
          }),
        })
      );
    });
  });

  describe('getAdSlot', () => {
    it('fetches single ad slot by id', async () => {
      const mockAdSlot = {
        id: '1',
        name: 'Slot 1',
        publisherId: 'pub1',
        publisher: {
          id: 'pub1',
          name: 'Publisher 1',
        },
      };
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockAdSlot,
      });

      const result = await getAdSlot('1');

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/ad-slots/1'),
        expect.any(Object)
      );
      expect(result).toEqual(mockAdSlot);
    });

    it('includes slot-specific revalidate tag', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({}),
      });

      await getAdSlot('slot-123');

      expect(mockFetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          next: expect.objectContaining({
            tags: ['ad-slot-slot-123'],
          }),
        })
      );
    });

    it('throws error when fetch fails', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 404,
      });

      await expect(getAdSlot('nonexistent')).rejects.toThrow('Failed to fetch ad slot');
    });
  });

  describe('bookAdSlot', () => {
    it('successfully books an ad slot', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true }),
      });

      const result = await bookAdSlot('slot-1', 'sponsor-1', 'Test message');

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/ad-slots/slot-1/book'),
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({
            sponsorId: 'sponsor-1',
            message: 'Test message',
          }),
        })
      );
      expect(result.success).toBe(true);
    });

    it('handles booking without message', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true }),
      });

      const result = await bookAdSlot('slot-1', 'sponsor-1');

      expect(mockFetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          body: JSON.stringify({
            sponsorId: 'sponsor-1',
            message: undefined,
          }),
        })
      );
      expect(result.success).toBe(true);
    });

    it('returns error when booking fails', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        json: async () => ({ error: 'Ad slot already booked' }),
      });

      const result = await bookAdSlot('slot-1', 'sponsor-1');

      expect(result.success).toBe(false);
      expect(result.error).toBe('Ad slot already booked');
    });

    it('returns generic error when response is not JSON', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        json: async () => {
          throw new Error('Invalid JSON');
        },
      });

      const result = await bookAdSlot('slot-1', 'sponsor-1');

      expect(result.success).toBe(false);
      expect(result.error).toBe('Failed to book placement');
    });

    it('handles network error', async () => {
      mockFetch.mockRejectedValueOnce(new Error('Network error'));

      const result = await bookAdSlot('slot-1', 'sponsor-1');

      expect(result.success).toBe(false);
      expect(result.error).toBe('Unexpected error');
    });
  });

  describe('unbookAdSlot', () => {
    it('successfully unbooks an ad slot', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
      });

      const result = await unbookAdSlot('slot-1');

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/ad-slots/slot-1/unbook'),
        expect.objectContaining({
          method: 'POST',
        })
      );
      expect(result.success).toBe(true);
    });

    it('returns error when unbooking fails', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
      });

      const result = await unbookAdSlot('slot-1');

      expect(result.success).toBe(false);
      expect(result.error).toBe('Failed to reset booking');
    });

    it('handles network error', async () => {
      mockFetch.mockRejectedValueOnce(new Error('Network error'));

      const result = await unbookAdSlot('slot-1');

      expect(result.success).toBe(false);
      expect(result.error).toBe('Unexpected error');
    });
  });
});
