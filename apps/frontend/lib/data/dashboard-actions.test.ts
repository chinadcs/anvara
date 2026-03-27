import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getPublisherPlacements, getPublisherStats, getSponsorStats } from './dashboard-actions';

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

describe('Dashboard Actions', () => {
  beforeEach(() => {
    mockFetch.mockClear();
  });

  describe('getPublisherStats', () => {
    it('fetches publisher stats', async () => {
      const mockStats = {
        totalAdSlots: 15,
        activeAdSlots: 10,
        totalImpressions: 500000,
        totalClicks: 25000,
        totalConversions: 250,
        totalRevenue: 50000,
        meanCpm: '100.00',
        meanCpc: '2.00',
        meanCpa: '200.00',
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockStats,
      });

      const result = await getPublisherStats();

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/dashboard/stats'),
        expect.any(Object)
      );
      expect(result).toEqual(mockStats);
    });

    it('throws error on failed fetch', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
      });

      await expect(getPublisherStats()).rejects.toThrow();
    });

    it('sets dashboard-stats tags', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({}),
      });

      await getPublisherStats();

      expect(mockFetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          next: expect.objectContaining({
            tags: ['dashboard-stats'],
          }),
        })
      );
    });
  });

  describe('getSponsorStats', () => {
    it('fetches sponsor stats', async () => {
      const mockStats = {
        totalCampaigns: 8,
        activeCampaigns: 5,
        totalSpent: 75000,
        remainingBudget: 25000,
        totalImpressions: 600000,
        totalClicks: 30000,
        totalConversions: 300,
        meanCpm: '125.00',
        meanCpc: '2.50',
        meanCpa: '250.00',
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockStats,
      });

      const result = await getSponsorStats();

      expect(result).toEqual(mockStats);
    });

    it('uses same endpoint as publisher stats', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({}),
      });

      await getSponsorStats();

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/dashboard/stats'),
        expect.any(Object)
      );
    });
  });

  describe('getPublisherPlacements', () => {
    it('fetches publisher placements', async () => {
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

      const result = await getPublisherPlacements();

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/placements'),
        expect.any(Object)
      );
      expect(result).toEqual(mockPlacements);
    });

    it('throws error on failed fetch', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
      });

      await expect(getPublisherPlacements()).rejects.toThrow();
    });

    it('sets placements tags', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => [],
      });

      await getPublisherPlacements();

      expect(mockFetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          next: expect.objectContaining({
            tags: ['placements'],
          }),
        })
      );
    });
  });
});
