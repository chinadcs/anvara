import type { AdSlot } from '@/lib/types';
import { render, screen } from '@testing-library/react';
import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AdSlotDetail } from './ad-slot-detail';

vi.mock('next/link', () => {
  return {
    default: ({ href, children }: { href: string; children: React.ReactNode }) => <a href={href}>{children}</a>,
  };
});

vi.mock('./booking-panel', () => ({
  BookingPanel: ({ adSlotId }: { adSlotId: string }) => (
    <div data-testid="booking-panel">Booking Panel for {adSlotId}</div>
  ),
}));

vi.mock('./listing-view-tracker', () => ({
  ListingViewTracker: ({ listingId }: { listingId: string }) => (
    <div data-testid="listing-view-tracker">Tracker {listingId}</div>
  ),
}));

vi.mock('./quote-request-modal', () => ({
  QuoteRequestSection: ({ variant }: { variant: string }) => (
    <div data-testid="quote-section">Quote {variant}</div>
  ),
}));

vi.mock('./reset-button', () => ({
  ResetButton: ({ adSlotId }: { adSlotId: string }) => (
    <button data-testid="reset-button">Reset {adSlotId}</button>
  ),
}));

describe('AdSlotDetail Component', () => {
  const mockAdSlot: AdSlot = {
    id: 'slot-1',
    name: 'Header Banner',
    type: 'DISPLAY',
    basePrice: 150,
    isAvailable: true,
    publisherId: 'pub-1',
    description: 'Top header advertising spot',
    publisher: {
      id: 'pub-1',
      name: 'Tech Publisher',
      website: 'https://tech.com',
    },
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders back to marketplace link', async () => {
    render(
      <AdSlotDetail
        adSlot={mockAdSlot}
        isSponsor={true}
        roleInfo={null}
        user={undefined}
      />
    );
    expect(screen.getByText(/back to marketplace/i)).toBeInTheDocument();
  });

  it('renders ad slot name', async () => {
    render(
      <AdSlotDetail
        adSlot={mockAdSlot}
        isSponsor={true}
        roleInfo={null}
        user={undefined}
      />
    );
    expect(screen.getByText('Header Banner')).toBeInTheDocument();
  });

  it('renders publisher name', async () => {
    render(
      <AdSlotDetail
        adSlot={mockAdSlot}
        isSponsor={true}
        roleInfo={null}
        user={undefined}
      />
    );
    expect(screen.getByText('Tech Publisher')).toBeInTheDocument();
  });

  it('renders type badge', async () => {
    render(
      <AdSlotDetail
        adSlot={mockAdSlot}
        isSponsor={true}
        roleInfo={null}
        user={undefined}
      />
    );
    expect(screen.getByText('DISPLAY')).toBeInTheDocument();
  });

  it('renders description', async () => {
    render(
      <AdSlotDetail
        adSlot={mockAdSlot}
        isSponsor={true}
        roleInfo={null}
        user={undefined}
      />
    );
    expect(screen.getByText('Top header advertising spot')).toBeInTheDocument();
  });

  it('renders base price', async () => {
    render(
      <AdSlotDetail
        adSlot={mockAdSlot}
        isSponsor={true}
        roleInfo={null}
        user={undefined}
      />
    );
    expect(screen.getByText(/\$150/)).toBeInTheDocument();
  });

  it('shows booking panel for sponsor on available slot', async () => {
    render(
      <AdSlotDetail
        adSlot={mockAdSlot}
        isSponsor={true}
        roleInfo={null}
        user={undefined}
      />
    );
    expect(screen.getByTestId('booking-panel')).toBeInTheDocument();
  });

  it('shows quote section for sponsor on unavailable slot', async () => {
    const unavailableSlot = { ...mockAdSlot, isAvailable: false };
    render(
      <AdSlotDetail
        adSlot={unavailableSlot}
        isSponsor={true}
        roleInfo={null}
        user={undefined}
      />
    );
    expect(screen.getByTestId('quote-section')).toBeInTheDocument();
  });

  it('shows reset button for booked slots', async () => {
    const bookedSlot = { ...mockAdSlot, isAvailable: false };
    render(
      <AdSlotDetail
        adSlot={bookedSlot}
        isSponsor={true}
        roleInfo={null}
        user={undefined}
      />
    );
    expect(screen.getByTestId('reset-button')).toBeInTheDocument();
  });

  it('shows listing view tracker', async () => {
    render(
      <AdSlotDetail
        adSlot={mockAdSlot}
        isSponsor={true}
        roleInfo={null}
        user={undefined}
      />
    );
    expect(screen.getByTestId('listing-view-tracker')).toBeInTheDocument();
  });
});
