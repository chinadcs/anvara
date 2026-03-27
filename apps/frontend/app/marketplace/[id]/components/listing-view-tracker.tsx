'use client';

import { trackListingView, useEngagementTracking } from '@/lib/analytics';
import { useEffect } from 'react';

interface ListingViewTrackerProps {
  listingId: string;
  listingName: string;
  listingType: string;
  price: number;
  isAvailable: boolean;
  publisherName?: string;
}

export function ListingViewTracker(props: ListingViewTrackerProps) {
  useEffect(() => {
    trackListingView(props);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.listingId]);

  useEngagementTracking(`listing_${props.listingId}`);

  return null;
}
