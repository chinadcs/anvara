import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getCampaigns } from './campaign-actions';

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

describe('Campaign Actions', () => {
  beforeEach(() => {
    mockFetch.mockClear();
  });

  describe('getCampaigns', () => {
    it('fetches campaigns for a sponsor', async () => {
      const mockCampaigns = [
        {
          id: 'campaign-1',
          name: 'Summer Sale',
          budget: 50000,
          spent: 30000,
          status: 'ACTIVE',
          startDate: '2024-06-01',
          endDate: '2024-08-31',
          sponsorId: 'sponsor-1',
          targetCategories: [],
          targetRegions: [],
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockCampaigns,
      });

      const result = await getCampaigns('sponsor-1');

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/campaigns'),
        expect.stringContaining('sponsorId=sponsor-1')
      );
      expect(result).toEqual(mockCampaigns);
    });

    it('returns empty array when no campaigns found', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => [],
      });

      const result = await getCampaigns('sponsor-1');

      expect(result).toEqual([]);
    });

    it('throws error on failed fetch', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
      });

      await expect(getCampaigns('sponsor-1')).rejects.toThrow();
    });

    it('sets revalidate tags', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => [],
      });

      await getCampaigns('sponsor-1');

      expect(mockFetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          next: expect.objectContaining({
            tags: ['campaigns', 'campaigns-sponsor-1'],
          }),
        })
      );
    });

    it('sets 60 second revalidate timeout', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => [],
      });

      await getCampaigns('sponsor-1');

      expect(mockFetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          next: expect.objectContaining({
            revalidate: 60,
          }),
        })
      );
    });
  });
});
