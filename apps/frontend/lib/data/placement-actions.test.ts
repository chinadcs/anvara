import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getPlacements } from './placement-actions';

const mockFetch = vi.fn();
global.fetch = mockFetch;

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

describe('Placement Actions', () => {
  beforeEach(() => {
    mockFetch.mockClear();
  });

  describe('getPlacements', () => {
    it('fetches all placements', async () => {
      const mockPlacements = [
        {
          id: 'placement-1',
          impressions: 50000,
          clicks: 2500,
          conversions: 100,
          agreedPrice: 150,
          status: 'ACTIVE',
          campaignId: 'campaign-1',
          adSlotId: 'slot-1',
          publisherId: 'pub-1',
          creativeId: 'creative-1',
          pricingModel: 'CPM',
          createdAt: new Date(),
          updatedAt: new Date(),
          startDate: new Date(),
          endDate: new Date(),
        },
      ];

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockPlacements,
      });

      const result = await getPlacements();

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/placements'),
        expect.any(Object)
      );
      expect(result).toEqual(mockPlacements);
    });

    it('returns empty array when no placements found', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => [],
      });

      const result = await getPlacements();

      expect(result).toEqual([]);
    });

    it('throws error on failed fetch', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
      });

      await expect(getPlacements()).rejects.toThrow();
    });

    it('sets placements tags', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => [],
      });

      await getPlacements();

      expect(mockFetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          next: expect.objectContaining({
            tags: ['placements'],
            revalidate: 60,
          }),
        })
      );
    });
  });
});
