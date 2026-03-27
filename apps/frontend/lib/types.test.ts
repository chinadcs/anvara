import { describe, it, expect } from 'vitest';
import { AdSlot, Campaign, Placement, Stats, PublisherStats, SponsorStats } from './types';

// Type validation tests to ensure interfaces are properly structured
describe('Type Definitions', () => {
  describe('AdSlot', () => {
    it('has required properties', () => {
      const adSlot: AdSlot = {
        id: 'slot-1',
        publisherId: 'pub-1',
        type: 'DISPLAY',
        name: 'Header Banner',
        basePrice: 100,
        description: 'Top header ad',
        isAvailable: true,
      };

      expect(adSlot.id).toBeDefined();
      expect(adSlot.publisherId).toBeDefined();
      expect(adSlot.type).toBeDefined();
      expect(adSlot.name).toBeDefined();
      expect(adSlot.basePrice).toBeGreaterThanOrEqual(0);
    });

    it('supports all ad slot types', () => {
      const types: Array<'DISPLAY' | 'VIDEO' | 'NEWSLETTER' | 'PODCAST'> = [
        'DISPLAY',
        'VIDEO',
        'NEWSLETTER',
        'PODCAST',
      ];

      types.forEach((type) => {
        const adSlot: AdSlot = {
          id: 'slot-1',
          name: 'Test',
          type,
          basePrice: 100,
          isAvailable: true,
          publisherId: 'pub-1',
        };
        expect(adSlot.type).toBe(type);
      });
    });
  });

  describe('Campaign', () => {
    it('has required properties', () => {
      const campaign: Campaign = {
        id: 'campaign-1',
        sponsorId: 'sponsor-1',
        name: 'Summer Sale',
        description: 'Summer sale campaign',
        startDate: '2024-06-01',
        endDate: '2024-08-31',
        budget: 50000,
        spent: 30000,
        status: 'ACTIVE',
        targetCategories: ['tech', 'business'],
        targetRegions: ['US', 'CA'],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      expect(campaign.id).toBeDefined();
      expect(campaign.sponsorId).toBeDefined();
      expect(campaign.name).toBeDefined();
      expect(campaign.budget).toBeGreaterThanOrEqual(0);
      expect(['DRAFT', 'ACTIVE', 'PAUSED', 'COMPLETED', 'APPROVED']).toContain(campaign.status);
    });
  });

  describe('Placement', () => {
    it('has required properties', () => {
      const placement: Placement = {
        id: 'placement-1',
        campaignId: 'campaign-1',
        adSlotId: 'slot-1',
        startDate: new Date('2024-06-01'),
        endDate: new Date('2024-06-30'),
        impressions: 1000000,
        clicks: 50000,
        conversions: 500,
        agreedPrice: 10000,
        status: 'ACTIVE',
        publisherId: 'pub-1',
        creativeId: 'creative-1',
        pricingModel: 'CPM',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      expect(placement.id).toBeDefined();
      expect(placement.campaignId).toBeDefined();
      expect(placement.adSlotId).toBeDefined();
      expect(placement.impressions).toBeGreaterThanOrEqual(0);
      expect(placement.agreedPrice).toBeGreaterThanOrEqual(0);
      expect(['PENDING', 'ACTIVE', 'COMPLETED']).toContain(placement.status);
    });
  });

  describe('Stats', () => {
    it('has stats properties', () => {
      const stats: Stats = {
        sponsors: 10,
        publishers: 20,
        activeCampaigns: 50,
        totalPlacements: 100,
        metrics: {
          totalImpressions: 1000000,
          totalClicks: 50000,
          totalConversions: 500,
          avgCtr: 5.0,
        },
      };

      expect(stats.sponsors).toBeGreaterThanOrEqual(0);
      expect(stats.publishers).toBeGreaterThanOrEqual(0);
      expect(stats.activeCampaigns).toBeGreaterThanOrEqual(0);
      expect(stats.totalPlacements).toBeGreaterThanOrEqual(0);
      expect(stats.metrics.totalImpressions).toBeGreaterThanOrEqual(0);
      expect(stats.metrics.avgCtr).toBeGreaterThanOrEqual(0);
    });
  });

  describe('PublisherStats', () => {
    it('has publisher stats properties', () => {
      const publisherStats: PublisherStats = {
        totalAdSlots: 15,
        activeAdSlots: 10,
        totalImpressions: 500000,
        totalClicks: 25000,
        totalConversions: 250,
        totalRevenue: 50000,
        meanCpm: '50.00',
        meanCpc: '2.00',
        meanCpa: '200.00',
      };

      expect(publisherStats.totalAdSlots).toBeGreaterThanOrEqual(0);
      expect(publisherStats.activeAdSlots).toBeGreaterThanOrEqual(0);
      expect(publisherStats.totalRevenue).toBeGreaterThanOrEqual(0);
    });
  });

  describe('SponsorStats', () => {
    it('has sponsor stats properties', () => {
      const sponsorStats: SponsorStats = {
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

      expect(sponsorStats.totalCampaigns).toBeGreaterThanOrEqual(0);
      expect(sponsorStats.activeCampaigns).toBeGreaterThanOrEqual(0);
      expect(sponsorStats.totalSpent).toBeGreaterThanOrEqual(0);
      expect(sponsorStats.remainingBudget).toBeGreaterThanOrEqual(0);
    });
  });
});
