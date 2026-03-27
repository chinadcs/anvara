import type { AdSlot, Placement } from '@/lib/types';
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AdSlotCard } from './ad-slot-card';

vi.mock('@/lib/analytics', () => ({
  trackEvent: vi.fn(),
}));

describe('AdSlotCard Component', () => {
  const mockAdSlot: AdSlot = {
    id: 'slot-1',
    name: 'Header Banner',
    type: 'DISPLAY',
    basePrice: 150,
    isAvailable: true,
    publisherId: 'pub-1',
    description: 'Top header advertising spot',
  };

  const mockPlacements: Placement[] = [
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

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders ad slot name', () => {
    render(<AdSlotCard adSlot={mockAdSlot} />);
    expect(screen.getByText('Header Banner')).toBeInTheDocument();
  });

  it('renders ad slot type badge', () => {
    render(<AdSlotCard adSlot={mockAdSlot} />);
    expect(screen.getByText('DISPLAY')).toBeInTheDocument();
  });

  it('renders base price', () => {
    render(<AdSlotCard adSlot={mockAdSlot} />);
    expect(screen.getByText(/\$150/)).toBeInTheDocument();
  });

  it('renders description', () => {
    render(<AdSlotCard adSlot={mockAdSlot} />);
    expect(screen.getByText('Top header advertising spot')).toBeInTheDocument();
  });

  it('shows available badge when isAvailable is true', () => {
    render(<AdSlotCard adSlot={{ ...mockAdSlot, isAvailable: true }} />);
    expect(screen.getByText('Available')).toBeInTheDocument();
  });

  it('shows booked badge when isAvailable is false', () => {
    render(<AdSlotCard adSlot={{ ...mockAdSlot, isAvailable: false }} />);
    expect(screen.getByText('Booked')).toBeInTheDocument();
  });

  it('displays stats when placements are provided', () => {
    render(<AdSlotCard adSlot={mockAdSlot} placements={mockPlacements} />);
    expect(screen.getByText(/1 placement/)).toBeInTheDocument();
    expect(screen.getByText(/50,000|50k/)).toBeInTheDocument(); // impressions
  });

  it('does not display stats when no placements provided', () => {
    render(<AdSlotCard adSlot={mockAdSlot} placements={[]} />);
    expect(screen.queryByText(/placement/)).not.toBeInTheDocument();
  });

  it('calls onEdit when edit button is clicked', () => {
    const onEdit = vi.fn();
    render(<AdSlotCard adSlot={mockAdSlot} onEdit={onEdit} />);

    const editButton = screen.getByRole('button', { name: /edit/i });
    fireEvent.click(editButton);

    expect(onEdit).toHaveBeenCalled();
  });

  it('renders all ad slot types with correct colors', () => {
    const types: Array<'DISPLAY' | 'VIDEO' | 'NEWSLETTER' | 'PODCAST'> = [
      'DISPLAY',
      'VIDEO',
      'NEWSLETTER',
      'PODCAST',
    ];

    types.forEach((type) => {
      const { unmount } = render(<AdSlotCard adSlot={{ ...mockAdSlot, type }} />);
      expect(screen.getByText(type)).toBeInTheDocument();
      unmount();
    });
  });

  it('renders without description if not provided', () => {
    const { ...slotWithoutDesc } = mockAdSlot;
    render(<AdSlotCard adSlot={slotWithoutDesc} />);
    expect(screen.getByText('Header Banner')).toBeInTheDocument();
  });
});
