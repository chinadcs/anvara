import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  AnalyticsEvents,
  isGAEnabled,
  trackBookingCompleted,
  trackBookingFailed,
  trackBookingStarted,
  trackButtonClick,
  trackCampaignCreated,
  trackCampaignUpdated,
  trackEvent,
  trackFormSubmit,
  trackListingClick,
  trackListingView,
  trackMarketplaceFilter,
  trackMarketplaceSearch,
} from './analytics';

describe('Analytics Module', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Setup window.gtag mock
    window.gtag = vi.fn();
    window.dataLayer = [];
  });

  afterEach(() => {
    delete window.gtag;
    delete window.dataLayer;
  });

  describe('isGAEnabled', () => {
    it('returns true when GA_MEASUREMENT_ID is set and window.gtag exists', () => {
      window.gtag = vi.fn();
      process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID = 'GA-123456';

      const result = isGAEnabled();

      expect(result).toBe(true);
    });

    it('returns false when GA_MEASUREMENT_ID is not set', () => {
      delete process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

      const result = isGAEnabled();

      expect(result).toBe(false);
    });

    it('returns false when window.gtag does not exist', () => {
      delete window.gtag;

      const result = isGAEnabled();

      expect(result).toBe(false);
    });
  });

  describe('trackEvent', () => {
    it('calls gtag with event name and parameters', () => {
      window.gtag = vi.fn();
      process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID = 'GA-123456';

      trackEvent('page_view', { page_path: '/test' });

      expect(window.gtag).toHaveBeenCalledWith('event', 'page_view', {
        page_path: '/test',
      });
    });

    it('handles events without parameters', () => {
      window.gtag = vi.fn();
      process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID = 'GA-123456';

      trackEvent('test_event');

      expect(window.gtag).toHaveBeenCalled();
    });
  });

  describe('Tracking Functions', () => {
    beforeEach(() => {
      window.gtag = vi.fn();
      process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID = 'GA-123456';
    });

    it('trackListingView fires correct event', () => {
      trackListingView({
        listingId: 'slot-1',
        listingName: 'Test Slot',
        listingType: 'DISPLAY',
        price: 150,
        isAvailable: true,
        publisherName: 'Test Publisher',
      });

      expect(window.gtag).toHaveBeenCalledWith(
        'event',
        AnalyticsEvents.VIEW_LISTING,
        expect.objectContaining({
          listingId: 'slot-1',
        })
      );
    });

    it('trackListingClick fires correct event', () => {
      trackListingClick({
        listingId: 'slot-1',
        listingName: 'Test Slot',
        listingType: 'DISPLAY',
        price: 150,
        position: 1,
      });

      expect(window.gtag).toHaveBeenCalledWith(
        'event',
        AnalyticsEvents.CLICK_LISTING,
        expect.objectContaining({
          listingId: 'slot-1',
        })
      );
    });

    it('trackBookingStarted fires correct event', () => {
      trackBookingStarted({ listingId: 'slot-1', price: 150 });

      expect(window.gtag).toHaveBeenCalledWith(
        'event',
        AnalyticsEvents.BOOKING_STARTED,
        expect.any(Object)
      );
    });

    it('trackBookingCompleted fires correct event', () => {
      trackBookingCompleted({
        listingId: 'slot-1',
        sponsorId: 'sponsor-1',
        hasMessage: true,
      });

      expect(window.gtag).toHaveBeenCalledWith(
        'event',
        AnalyticsEvents.BOOKING_COMPLETED,
        expect.any(Object)
      );
    });

    it('trackBookingFailed fires correct event', () => {
      trackBookingFailed({ listingId: 'slot-1', error: 'Already booked' });

      expect(window.gtag).toHaveBeenCalledWith(
        'event',
        AnalyticsEvents.BOOKING_FAILED,
        expect.any(Object)
      );
    });

    it('trackMarketplaceSearch fires correct event', () => {
      trackMarketplaceSearch({
        query: 'banner',
        filterType: 'DISPLAY',
        filterAvailable: 'available',
        resultCount: 5,
      });

      expect(window.gtag).toHaveBeenCalledWith(
        'event',
        AnalyticsEvents.MARKETPLACE_SEARCHED,
        expect.any(Object)
      );
    });

    it('trackMarketplaceFilter fires correct event', () => {
      trackMarketplaceFilter({ filterName: 'type', filterValue: 'DISPLAY' });

      expect(window.gtag).toHaveBeenCalledWith(
        'event',
        AnalyticsEvents.MARKETPLACE_FILTERED,
        expect.any(Object)
      );
    });

    it('trackCampaignCreated fires correct event', () => {
      trackCampaignCreated({ campaignName: 'Summer Sale', budget: 50000 });

      expect(window.gtag).toHaveBeenCalledWith(
        'event',
        AnalyticsEvents.CAMPAIGN_CREATED,
        expect.any(Object)
      );
    });

    it('trackCampaignUpdated fires correct event', () => {
      trackCampaignUpdated({ campaignId: 'campaign-1', newStatus: 'ACTIVE' });

      expect(window.gtag).toHaveBeenCalledWith(
        'event',
        AnalyticsEvents.CAMPAIGN_UPDATED,
        expect.any(Object)
      );
    });

    it('trackButtonClick fires correct event', () => {
      trackButtonClick('book_now', 'listing_detail');

      expect(window.gtag).toHaveBeenCalled();
    });

    it('trackFormSubmit fires correct event', () => {
      trackFormSubmit('quote_request', true, { quoteId: 'quote-1' });

      expect(window.gtag).toHaveBeenCalled();
    });
  });

  describe('AnalyticsEvents', () => {
    it('contains all required event names', () => {
      expect(AnalyticsEvents.VIEW_LISTING).toBeDefined();
      expect(AnalyticsEvents.CLICK_LISTING).toBeDefined();
      expect(AnalyticsEvents.BOOKING_STARTED).toBeDefined();
      expect(AnalyticsEvents.BOOKING_COMPLETED).toBeDefined();
      expect(AnalyticsEvents.BOOKING_FAILED).toBeDefined();
      expect(AnalyticsEvents.MARKETPLACE_SEARCHED).toBeDefined();
      expect(AnalyticsEvents.MARKETPLACE_FILTERED).toBeDefined();
      expect(AnalyticsEvents.CAMPAIGN_CREATED).toBeDefined();
      expect(AnalyticsEvents.CAMPAIGN_UPDATED).toBeDefined();
      expect(AnalyticsEvents.NEWSLETTER_SUBSCRIBED).toBeDefined();
    });
  });
});
