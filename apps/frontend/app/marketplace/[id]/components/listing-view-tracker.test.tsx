import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render } from '@testing-library/react';
import { ListingViewTracker } from './listing-view-tracker';

const { mockTrackListingView, mockUseEngagementTracking } = vi.hoisted(() => ({
  mockTrackListingView: vi.fn(),
  mockUseEngagementTracking: vi.fn(),
}));

vi.mock('@/lib/analytics', () => ({
  trackListingView: mockTrackListingView,
  useEngagementTracking: mockUseEngagementTracking,
}));

describe('ListingViewTracker Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders nothing visible', () => {
    const { container } = render(
      <ListingViewTracker
        listingId="slot-1"
        listingName="Test Slot"
        listingType="DISPLAY"
        price={150}
        isAvailable={true}
        publisherName="Test Publisher"
      />
    );
    expect(container.firstChild).toBeNull();
  });

  it('tracks listing view on mount', () => {
    render(
      <ListingViewTracker
        listingId="slot-1"
        listingName="Test Slot"
        listingType="DISPLAY"
        price={150}
        isAvailable={true}
        publisherName="Test Publisher"
      />
    );

    expect(mockTrackListingView).toHaveBeenCalledWith({
      listingId: 'slot-1',
      listingName: 'Test Slot',
      listingType: 'DISPLAY',
      price: 150,
      isAvailable: true,
      publisherName: 'Test Publisher',
    });
  });

  it('activates engagement tracking', () => {
    render(
      <ListingViewTracker
        listingId="slot-1"
        listingName="Test Slot"
        listingType="DISPLAY"
        price={150}
        isAvailable={true}
        publisherName="Test Publisher"
      />
    );

    expect(mockUseEngagementTracking).toHaveBeenCalledWith('listing_slot-1');
  });

  it('updates tracking on listingId change', () => {
    const { rerender } = render(
      <ListingViewTracker
        listingId="slot-1"
        listingName="Test Slot"
        listingType="DISPLAY"
        price={150}
        isAvailable={true}
        publisherName="Test Publisher"
      />
    );

    expect(mockTrackListingView).toHaveBeenCalledTimes(1);

    rerender(
      <ListingViewTracker
        listingId="slot-2"
        listingName="Another Slot"
        listingType="VIDEO"
        price={300}
        isAvailable={false}
        publisherName="Another Publisher"
      />
    );

    expect(mockTrackListingView).toHaveBeenCalledTimes(2);
    expect(mockTrackListingView).toHaveBeenLastCalledWith({
      listingId: 'slot-2',
      listingName: 'Another Slot',
      listingType: 'VIDEO',
      price: 300,
      isAvailable: false,
      publisherName: 'Another Publisher',
    });
  });
});
