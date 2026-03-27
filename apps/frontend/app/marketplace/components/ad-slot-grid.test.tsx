import type { AdSlot } from '@/lib/types';
import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as analytics from '@/lib/analytics';
import { AdSlotGrid } from './ad-slot-grid';

vi.mock('next/link', () => {
  return {
    default: ({ href, children, onClick }: { href: string; children: React.ReactNode; onClick: () => void }) => (
      <a href={href} onClick={onClick}>
        {children}
      </a>
    ),
  };
});

vi.mock('@/lib/analytics', () => ({
  trackListingClick: vi.fn(),
}));

describe('AdSlotGrid Component', () => {
  const mockAdSlots: AdSlot[] = [
    {
      id: 'slot-1',
      name: 'Header Banner',
      type: 'DISPLAY',
      basePrice: 150,
      isAvailable: true,
      publisherId: 'pub-1',
      publisher: {
        id: 'pub-1',
        name: 'Tech Publisher',
        website: 'https://tech.com',
      },
    },
    {
      id: 'slot-2',
      name: 'Video Spot',
      type: 'VIDEO',
      basePrice: 300,
      isAvailable: false,
      publisherId: 'pub-2',
      publisher: {
        id: 'pub-2',
        name: 'Video Network',
      },
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders empty state when no ad slots', () => {
    render(<AdSlotGrid adSlots={[]} />);
    expect(screen.getByText(/no slots available/i)).toBeInTheDocument();
  });

  it('renders grid of ad slots', () => {
    render(<AdSlotGrid adSlots={mockAdSlots} />);
    expect(screen.getByText('Header Banner')).toBeInTheDocument();
    expect(screen.getByText('Video Spot')).toBeInTheDocument();
  });

  it('renders slot names', () => {
    render(<AdSlotGrid adSlots={mockAdSlots} />);
    expect(screen.getByText('Header Banner')).toBeInTheDocument();
    expect(screen.getByText('Video Spot')).toBeInTheDocument();
  });

  it('renders publisher names', () => {
    render(<AdSlotGrid adSlots={mockAdSlots} />);
    expect(screen.getByText(/Tech Publisher/)).toBeInTheDocument();
    expect(screen.getByText(/Video Network/)).toBeInTheDocument();
  });

  it('renders type badges', () => {
    render(<AdSlotGrid adSlots={mockAdSlots} />);
    expect(screen.getByText('Display')).toBeInTheDocument();
    expect(screen.getByText('Video')).toBeInTheDocument();
  });

  it('renders prices', () => {
    render(<AdSlotGrid adSlots={mockAdSlots} />);
    expect(screen.getByText(/\$150/)).toBeInTheDocument();
    expect(screen.getByText(/\$300/)).toBeInTheDocument();
  });

  it('renders availability indicators', () => {
    render(<AdSlotGrid adSlots={mockAdSlots} />);
    // Should show available and booked icons
    const availableElement = screen.queryByText(/available/i);
    const bookedElement = screen.queryByText(/booked/i);
    expect(availableElement || bookedElement).toBeTruthy();
  });

  it('links to slot detail page', () => {
    render(<AdSlotGrid adSlots={mockAdSlots} />);
    const links = screen.getAllByRole('link');
    expect(links[0]).toHaveAttribute('href', '/marketplace/slot-1');
    expect(links[1]).toHaveAttribute('href', '/marketplace/slot-2');
  });

  it('tracks listing click on link click', () => {
    render(<AdSlotGrid adSlots={mockAdSlots} />);

    const link = screen.getAllByRole('link')[0];
    fireEvent.click(link);

    expect(vi.mocked(analytics.trackListingClick)).toHaveBeenCalled();
  });

  it('renders all ad slot types correctly', () => {
    const allTypes: Array<'DISPLAY' | 'VIDEO' | 'NEWSLETTER' | 'PODCAST'> = [
      'DISPLAY',
      'VIDEO',
      'NEWSLETTER',
      'PODCAST',
    ];

    const slotsOfAllTypes = allTypes.map((type, i) => ({
      id: `slot-${i}`,
      name: `${type} Slot`,
      type,
      basePrice: 100,
      isAvailable: true,
      publisherId: 'pub-1',
    }));

    render(<AdSlotGrid adSlots={slotsOfAllTypes} />);

    const labelMap: Record<string, string> = {
      DISPLAY: 'Display',
      VIDEO: 'Video',
      NEWSLETTER: 'Newsletter',
      PODCAST: 'Podcast',
    };
    allTypes.forEach((type) => {
      expect(screen.getByText(labelMap[type])).toBeInTheDocument();
    });
  });
});
