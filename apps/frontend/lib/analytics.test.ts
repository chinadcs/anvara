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
  const originalEnv = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

  beforeEach(() => {
    vi.clearAllMocks();
    // Setup window.gtag mock (used by safeGtag)
    window.gtag = vi.fn();
    window.dataLayer = [];
    // Default environment for tests that need GA enabled
    process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID = 'GA-123456';
  });

  afterEach(() => {
    // Restore environment
    if (originalEnv !== undefined) {
      process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID = originalEnv;
    } else {
      delete process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
    }
    delete window.gtag;
    delete window.dataLayer;
  });

  describe('isGAEnabled', () => {
    it('returns true when GA_MEASUREMENT_ID is set', () => {
      process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID = 'GA-123456';
      expect(isGAEnabled()).toBe(true);
    });

    it('returns false when GA_MEASUREMENT_ID is not set', () => {
      delete process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
      expect(isGAEnabled()).toBe(false);
    });

    it('returns false when window is undefined (server-side)', () => {
      // Simulate server environment
      const originalWindow = global.window;
      delete global.window;
      try {
        expect(isGAEnabled()).toBe(false);
      } finally {
        global.window = originalWindow;
      }
    });
  });

  describe('trackEvent', () => {
    it('calls gtag with event name and parameters', () => {
      trackEvent('page_view', { page_path: '/test' });
      expect(window.gtag).toHaveBeenCalledWith('event', 'page_view', { page_path: '/test' });
    });

    it('handles events without parameters (passes empty object)', () => {
      trackEvent('test_event');
      expect(window.gtag).toHaveBeenCalledWith('event', 'test_event', {});
    });
  });

  describe('Tracking Functions', () => {
    beforeEach(() => {
      // Ensure GA is enabled and gtag is mocked
      process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID = 'GA-123456';
      window.gtag = vi.fn();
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

      expect(window.gtag).toHaveBeenCalledWith('event', AnalyticsEvents.VIEW_LISTING, {
        listing_id: 'slot-1',
        listing_name: 'Test Slot',
        listing_type: 'DISPLAY',
        price: 150,
        is_available: true,
        publisher_name: 'Test Publisher',
      });
    });

    it('trackListingClick fires correct event', () => {
      trackListingClick({
        listingId: 'slot-1',
        listingName: 'Test Slot',
        listingType: 'DISPLAY',
        price: 150,
        position: 1,
      });

      expect(window.gtag).toHaveBeenCalledWith('event', AnalyticsEvents.CLICK_LISTING, {
        listing_id: 'slot-1',
        listing_name: 'Test Slot',
        listing_type: 'DISPLAY',
        price: 150,
        position: 1,
      });
    });

    it('trackBookingStarted fires correct event', () => {
      trackBookingStarted({ listingId: 'slot-1', price: 150 });

      expect(window.gtag).toHaveBeenCalledWith('event', AnalyticsEvents.BOOKING_STARTED, {
        listing_id: 'slot-1',
        price: 150,
        funnel_step: 'booking_initiated',
      });
    });

    it('trackBookingCompleted fires correct event', () => {
      trackBookingCompleted({
        listingId: 'slot-1',
        sponsorId: 'sponsor-1',
        hasMessage: true,
      });

      expect(window.gtag).toHaveBeenCalledWith('event', AnalyticsEvents.BOOKING_COMPLETED, {
        listing_id: 'slot-1',
        sponsor_id: 'sponsor-1',
        has_message: true,
        funnel_step: 'booking_completed',
      });
    });

    it('trackBookingFailed fires correct event', () => {
      trackBookingFailed({ listingId: 'slot-1', error: 'Already booked' });

      expect(window.gtag).toHaveBeenCalledWith('event', AnalyticsEvents.BOOKING_FAILED, {
        listing_id: 'slot-1',
        error_message: 'Already booked',
      });
    });

    it('trackMarketplaceSearch fires correct event', () => {
      trackMarketplaceSearch({
        query: 'banner',
        filterType: 'DISPLAY',
        filterAvailable: 'available',
        resultCount: 5,
      });

      expect(window.gtag).toHaveBeenCalledWith('event', AnalyticsEvents.MARKETPLACE_SEARCHED, {
        search_query: 'banner',
        filter_type: 'DISPLAY',
        filter_available: 'available',
        result_count: 5,
      });
    });

    it('trackMarketplaceFilter fires correct event', () => {
      trackMarketplaceFilter({ filterName: 'type', filterValue: 'DISPLAY' });

      expect(window.gtag).toHaveBeenCalledWith('event', AnalyticsEvents.MARKETPLACE_FILTERED, {
        filter_name: 'type',
        filter_value: 'DISPLAY',
      });
    });

    it('trackCampaignCreated fires correct event', () => {
      trackCampaignCreated({ campaignName: 'Summer Sale', budget: 50000 });

      expect(window.gtag).toHaveBeenCalledWith('event', AnalyticsEvents.CAMPAIGN_CREATED, {
        campaign_name: 'Summer Sale',
        budget: 50000,
      });
    });

    it('trackCampaignUpdated fires correct event', () => {
      trackCampaignUpdated({ campaignId: 'campaign-1', newStatus: 'ACTIVE' });

      expect(window.gtag).toHaveBeenCalledWith('event', AnalyticsEvents.CAMPAIGN_UPDATED, {
        campaign_id: 'campaign-1',
        new_status: 'ACTIVE',
      });
    });

    it('trackButtonClick fires correct event', () => {
      trackButtonClick('book_now', 'listing_detail');

      expect(window.gtag).toHaveBeenCalledWith('event', 'button_click', {
        button_name: 'book_now',
        location: 'listing_detail',
      });
    });

    it('trackButtonClick includes additional parameters', () => {
      trackButtonClick('book_now', 'listing_detail', { extra: 'value' });

      expect(window.gtag).toHaveBeenCalledWith('event', 'button_click', {
        button_name: 'book_now',
        location: 'listing_detail',
        extra: 'value',
      });
    });

    it('trackFormSubmit fires correct event', () => {
      trackFormSubmit('quote_request', true, { quoteId: 'quote-1' });

      expect(window.gtag).toHaveBeenCalledWith('event', AnalyticsEvents.FORM_SUBMIT, {
        form_name: 'quote_request',
        success: 'true',
        quoteId: 'quote-1',
      });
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
