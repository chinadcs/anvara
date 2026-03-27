import type { AdSlot, Placement } from '@/lib/types';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AdSlotList } from './ad-slot-list';

vi.mock('@/app/components/pagination', () => ({
  Pagination: ({ onPageChange, totalPages }: { onPageChange: (page: number) => void; totalPages: number }) => (
    <div data-testid="pagination">
      <button onClick={() => onPageChange(1)}>Page 1</button>
      <button onClick={() => onPageChange(2)}>Page 2</button>
      <span>{totalPages} pages</span>
    </div>
  ),
}));

describe('AdSlotList Component', () => {
  const mockAdSlots: AdSlot[] = [
    {
      id: 'slot-1',
      name: 'Header Banner',
      type: 'DISPLAY',
      basePrice: 150,
      isAvailable: true,
      publisherId: 'pub-1',
      description: 'Top banner',
    },
    {
      id: 'slot-2',
      name: 'Video Player',
      type: 'VIDEO',
      basePrice: 300,
      isAvailable: false,
      publisherId: 'pub-1',
      description: 'Video spot',
    },
  ];

  const mockPlacements: Placement[] = [];

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders empty state when no ad slots', () => {
    render(<AdSlotList adSlots={[]} placements={mockPlacements} />);
    expect(screen.getByText(/no ad slots/i)).toBeInTheDocument();
  });

  it('renders search input', () => {
    render(<AdSlotList adSlots={mockAdSlots} placements={mockPlacements} />);
    expect(screen.getByPlaceholderText(/search/i)).toBeInTheDocument();
  });

  it('renders type filter pills', () => {
    render(<AdSlotList adSlots={mockAdSlots} placements={mockPlacements} />);
    expect(screen.getByText('DISPLAY')).toBeInTheDocument();
    expect(screen.getByText('VIDEO')).toBeInTheDocument();
    expect(screen.getByText('NEWSLETTER')).toBeInTheDocument();
    expect(screen.getByText('PODCAST')).toBeInTheDocument();
  });

  it('renders availability filter', () => {
    render(<AdSlotList adSlots={mockAdSlots} placements={mockPlacements} />);
    const select = screen.getByDisplayValue(/all/i);
    expect(select).toBeInTheDocument();
  });

  it('renders ad slot cards', () => {
    render(<AdSlotList adSlots={mockAdSlots} placements={mockPlacements} />);
    expect(screen.getByText('Header Banner')).toBeInTheDocument();
    expect(screen.getByText('Video Player')).toBeInTheDocument();
  });

  it('filters ad slots by search text', async () => {
    const user = userEvent.setup();
    render(<AdSlotList adSlots={mockAdSlots} placements={mockPlacements} />);

    const searchInput = screen.getByPlaceholderText(/search/i);
    await user.type(searchInput, 'Video');

    await waitFor(() => {
      expect(screen.getByText('Video Player')).toBeInTheDocument();
      expect(screen.queryByText('Header Banner')).not.toBeInTheDocument();
    });
  });

  it('filters by type', async () => {
    const user = userEvent.setup();
    render(<AdSlotList adSlots={mockAdSlots} placements={mockPlacements} />);

    const displayPill = screen.getAllByText('DISPLAY')[0];
    await user.click(displayPill);

    await waitFor(() => {
      expect(screen.getByText('Header Banner')).toBeInTheDocument();
      expect(screen.queryByText('Video Player')).not.toBeInTheDocument();
    });
  });

  it('filters by availability', async () => {
    const user = userEvent.setup();
    render(<AdSlotList adSlots={mockAdSlots} placements={mockPlacements} />);

    const availabilitySelect = screen.getByDisplayValue(/all/i);
    await user.selectOptions(availabilitySelect, 'available');

    await waitFor(() => {
      expect(screen.getByText('Header Banner')).toBeInTheDocument();
      expect(screen.queryByText('Video Player')).not.toBeInTheDocument();
    });
  });

  it('shows clear button when filters are active', async () => {
    const user = userEvent.setup();
    render(<AdSlotList adSlots={mockAdSlots} placements={mockPlacements} />);

    const searchInput = screen.getByPlaceholderText(/search/i);
    await user.type(searchInput, 'Banner');

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /clear/i })).toBeInTheDocument();
    });
  });

  it('clears all filters when clear button is clicked', async () => {
    const user = userEvent.setup();
    render(<AdSlotList adSlots={mockAdSlots} placements={mockPlacements} />);

    const searchInput = screen.getByPlaceholderText(/search/i);
    await user.type(searchInput, 'Video');

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /clear/i })).toBeInTheDocument();
    });

    const clearButton = screen.getByRole('button', { name: /clear/i });
    await user.click(clearButton);

    // Both items should be visible again
    await waitFor(() => {
      expect(screen.getByText('Header Banner')).toBeInTheDocument();
      expect(screen.getByText('Video Player')).toBeInTheDocument();
    });
  });

  it('renders pagination', () => {
    render(<AdSlotList adSlots={mockAdSlots} placements={mockPlacements} />);
    expect(screen.getByTestId('pagination')).toBeInTheDocument();
  });

  it('paginates ad slots (6 per page)', () => {
    const manySlots = Array.from({ length: 12 }, (_, i) => ({
      id: `slot-${i}`,
      name: `Slot ${i}`,
      type: 'DISPLAY' as const,
      basePrice: 100,
      isAvailable: true,
      publisherId: 'pub-1',
    }));

    render(<AdSlotList adSlots={manySlots} placements={mockPlacements} />);

    // First page should show 6 items
    expect(screen.getByText('Slot 0')).toBeInTheDocument();
    expect(screen.getByText('Slot 5')).toBeInTheDocument();
  });
});
