// lib/analytics.ts
'use client';

import { usePathname, useSearchParams } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { logger } from './utils';

type GtagConfigParams = [
  command: 'config',
  target: string,
  config?: Record<string, string | number | boolean>,
];
type GtagEventParams = [
  command: 'event',
  action: string,
  params?: Record<string, string | number | boolean>,
];
type GtagJsParams = [command: 'js', date: Date];
type GtagSetParams = [command: 'set', config: Record<string, string | number | boolean>];

type GtagParams = GtagConfigParams | GtagEventParams | GtagJsParams | GtagSetParams;

declare global {
  interface Window {
    gtag?: (...args: GtagParams) => void;
    dataLayer?: GtagParams[];
  }
}

/**
 * Safely call gtag, queuing to the dataLayer if the gtag.js script hasn't
 * loaded yet. The gtag.js library replays the dataLayer on init, so nothing
 * is lost.
 */
const safeGtag = (...args: GtagParams): void => {
  if (typeof window === 'undefined') return;

  if (typeof window.gtag === 'function') {
    window.gtag(...args);
  } else {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(args as unknown as GtagParams);
  }
};

export const isGAEnabled = (): boolean => {
  return typeof window !== 'undefined' && !!process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
};

export const pageview = (url: string): void => {
  const measurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
  if (isGAEnabled() && measurementId) {
    safeGtag('config', measurementId, {
      page_path: url,
    });
  } else if (process.env.NODE_ENV === 'development') {
    logger.log(`[GA] Pageview: ${url}`);
  }
};

export type EventParams = Record<string, string | number | boolean>;

export const trackEvent = (action: string, params: EventParams = {}): void => {
  if (isGAEnabled()) {
    safeGtag('event', action, params);
  } else if (process.env.NODE_ENV === 'development') {
    logger.log(`[GA] Event: ${action}`, params);
  }
};

export const usePageViewTracking = (): void => {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (pathname && process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID) {
      const qs = searchParams?.toString();
      const url = qs ? `${pathname}?${qs}` : pathname;
      pageview(url);
    }
  }, [pathname, searchParams]);
};

export const AnalyticsEvents = {
  // Navigation
  NAVIGATE: 'navigate',

  // Marketplace micro-conversions
  VIEW_LISTING: 'view_listing',
  CLICK_LISTING: 'click_listing',
  MARKETPLACE_SEARCHED: 'marketplace_searched',
  MARKETPLACE_FILTERED: 'marketplace_filtered',

  // Booking funnel (macro-conversion)
  REQUEST_PLACEMENT: 'request_placement',
  BOOKING_STARTED: 'booking_started',
  BOOKING_COMPLETED: 'booking_completed',
  BOOKING_FAILED: 'booking_failed',

  // Publisher actions
  VIEW_PLACEMENT_DETAILS: 'view_placement_details',
  CONTACT_PUBLISHER: 'contact_publisher',
  EDIT_AD_SLOT: 'edit_ad_slot',
  DELETE_AD_SLOT: 'delete_ad_slot',

  // Campaign macro-conversions
  CREATE_CAMPAIGN: 'create_campaign',
  CAMPAIGN_CREATED: 'campaign_created',
  CAMPAIGN_UPDATED: 'campaign_updated',

  // Auth
  LOGIN: 'login',
  SIGNUP: 'signup',
  LOGOUT: 'logout',

  // Quote requests
  QUOTE_REQUEST_OPENED: 'quote_request_opened',
  QUOTE_REQUESTED: 'quote_requested',

  // Newsletter
  NEWSLETTER_SUBSCRIBED: 'newsletter_subscribed',

  // Engagement
  SCROLL_DEPTH: 'scroll_depth',
  TIME_ON_PAGE: 'time_on_page',
  EXIT_INTENT: 'exit_intent',
  FORM_SUBMIT: 'form_submit',
} as const;

export interface ListingTrackingParams {
  listingId: string;
  listingName: string;
  listingType: string;
  price: number;
  isAvailable: boolean;
  publisherName?: string;
}

/** Fire when a listing detail page is viewed (micro-conversion). */
export const trackListingView = (params: ListingTrackingParams): void => {
  trackEvent(AnalyticsEvents.VIEW_LISTING, {
    listing_id: params.listingId,
    listing_name: params.listingName,
    listing_type: params.listingType,
    price: params.price,
    is_available: params.isAvailable,
    publisher_name: params.publisherName ?? '',
  });
};

/** Fire when a listing card is clicked in the grid (intent signal). */
export const trackListingClick = (params: {
  listingId: string;
  listingName: string;
  listingType: string;
  price: number;
  position: number;
}): void => {
  trackEvent(AnalyticsEvents.CLICK_LISTING, {
    listing_id: params.listingId,
    listing_name: params.listingName,
    listing_type: params.listingType,
    price: params.price,
    position: params.position,
  });
};

/** Fire when user initiates the booking flow (clicks "Book This Placement"). */
export const trackBookingStarted = (params: { listingId: string; price: number }): void => {
  trackEvent(AnalyticsEvents.BOOKING_STARTED, {
    listing_id: params.listingId,
    price: params.price,
    funnel_step: 'booking_initiated',
  });
};

/** Fire on successful booking submission (macro-conversion). */
export const trackBookingCompleted = (params: {
  listingId: string;
  sponsorId: string;
  hasMessage: boolean;
}): void => {
  trackEvent(AnalyticsEvents.BOOKING_COMPLETED, {
    listing_id: params.listingId,
    sponsor_id: params.sponsorId,
    has_message: params.hasMessage,
    funnel_step: 'booking_completed',
  });
};

/** Fire when a booking attempt fails. */
export const trackBookingFailed = (params: { listingId: string; error: string }): void => {
  trackEvent(AnalyticsEvents.BOOKING_FAILED, {
    listing_id: params.listingId,
    error_message: params.error,
  });
};

/** Fire when user searches or filters the marketplace. */
export const trackMarketplaceSearch = (params: {
  query: string;
  filterType: string;
  filterAvailable: string;
  resultCount: number;
}): void => {
  trackEvent(AnalyticsEvents.MARKETPLACE_SEARCHED, {
    search_query: params.query,
    filter_type: params.filterType,
    filter_available: params.filterAvailable,
    result_count: params.resultCount,
  });
};

/** Fire when user changes a filter pill (type/availability). */
export const trackMarketplaceFilter = (params: {
  filterName: string;
  filterValue: string;
}): void => {
  trackEvent(AnalyticsEvents.MARKETPLACE_FILTERED, {
    filter_name: params.filterName,
    filter_value: params.filterValue,
  });
};

/** Fire when a new campaign is successfully created (macro-conversion). */
export const trackCampaignCreated = (params: { campaignName: string; budget: number }): void => {
  trackEvent(AnalyticsEvents.CAMPAIGN_CREATED, {
    campaign_name: params.campaignName,
    budget: params.budget,
  });
};

/** Fire when an existing campaign is updated. */
export const trackCampaignUpdated = (params: { campaignId: string; newStatus?: string }): void => {
  trackEvent(AnalyticsEvents.CAMPAIGN_UPDATED, {
    campaign_id: params.campaignId,
    new_status: params.newStatus ?? '',
  });
};

export const trackButtonClick = (
  buttonName: string,
  location: string,
  additionalParams: EventParams = {}
): void => {
  trackEvent('button_click', {
    button_name: buttonName,
    location,
    ...additionalParams,
  });
};

export const trackFormSubmit = (
  formName: string,
  success: boolean,
  additionalParams: EventParams = {}
): void => {
  trackEvent('form_submit', {
    form_name: formName,
    success: success ? 'true' : 'false',
    ...additionalParams,
  });
};

/**
 * Tracks scroll depth milestones (25 / 50 / 75 / 100 %) for a given page.
 * Each milestone fires at most once per mount.
 */
export const useScrollDepth = (pageName: string): void => {
  useEffect(() => {
    const milestones = [25, 50, 75, 100];
    const fired = new Set<number>();

    const onScroll = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollable <= 0) return;
      const pct = Math.round((window.scrollY / scrollable) * 100);
      for (const m of milestones) {
        if (pct >= m && !fired.has(m)) {
          fired.add(m);
          trackEvent(AnalyticsEvents.SCROLL_DEPTH, { page: pageName, depth_percent: m });
        }
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [pageName]);
};

/**
 * Tracks time spent on a page.
 * Fires milestone events at 30 s, 60 s, 2 min, and 5 min.
 * Fires a final event with the total time on unmount.
 */
export const useTimeOnPage = (pageName: string): void => {
  const startRef = useRef(Date.now());

  useEffect(() => {
    startRef.current = Date.now();
    const milestones = [30, 60, 120, 300]; // seconds
    const fired = new Set<number>();

    const id = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startRef.current) / 1000);
      for (const m of milestones) {
        if (elapsed >= m && !fired.has(m)) {
          fired.add(m);
          trackEvent(AnalyticsEvents.TIME_ON_PAGE, { page: pageName, seconds: m });
        }
      }
    }, 5_000);

    return () => {
      clearInterval(id);
      const total = Math.floor((Date.now() - startRef.current) / 1000);
      if (total > 0) {
        trackEvent(AnalyticsEvents.TIME_ON_PAGE, { page: pageName, seconds: total, is_exit: true });
      }
    };
  }, [pageName]);
};

/**
 * Convenience hook that combines scroll-depth and time-on-page tracking.
 * Drop into any client component that represents a meaningful page view.
 */
export const useEngagementTracking = (pageName: string): void => {
  useScrollDepth(pageName);
  useTimeOnPage(pageName);
};
