import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MarketplaceFilters } from './marketplace-filters';

const mockPush = vi.fn();
vi.mock('next/navigation', () => ({
  useRouter: vi.fn().mockReturnValue({
    push: mockPush,
  }),
  usePathname: vi.fn().mockReturnValue('/marketplace'),
  useSearchParams: vi.fn().mockReturnValue(new URLSearchParams()),
}));

vi.mock('@/lib/analytics', () => ({
  trackMarketplaceSearch: vi.fn(),
  trackMarketplaceFilter: vi.fn(),
}));

describe('MarketplaceFilters Component', () => {
  beforeEach(() => {
    mockPush.mockClear();
  });

  it('renders search input', () => {
    render(<MarketplaceFilters q="" type="" available="" />);
    expect(screen.getByPlaceholderText(/search/i)).toBeInTheDocument();
  });

  it('renders availability filter select', () => {
    render(<MarketplaceFilters q="" type="" available="" />);
    expect(screen.getByDisplayValue(/all/i)).toBeInTheDocument();
  });

  it('renders type filter pills', () => {
    render(<MarketplaceFilters q="" type="" available="" />);
    expect(screen.getByText('DISPLAY')).toBeInTheDocument();
    expect(screen.getByText('VIDEO')).toBeInTheDocument();
    expect(screen.getByText('NEWSLETTER')).toBeInTheDocument();
    expect(screen.getByText('PODCAST')).toBeInTheDocument();
  });

  it('shows clear button when filters are active', () => {
    render(<MarketplaceFilters q="test" type="" available="" />);
    expect(screen.getByRole('button', { name: /clear/i })).toBeInTheDocument();
  });

  it('does not show clear button when no filters active', () => {
    render(<MarketplaceFilters q="" type="" available="" />);
    expect(screen.queryByRole('button', { name: /clear/i })).not.toBeInTheDocument();
  });

  it('searches by query', async () => {
    const user = userEvent.setup();
    render(<MarketplaceFilters q="" type="" available="" />);

    const searchInput = screen.getByPlaceholderText(/search/i);
    await user.type(searchInput, 'banner');

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalled();
    });
  });

  it('filters by type', async () => {
    const user = userEvent.setup();
    render(<MarketplaceFilters q="" type="" available="" />);

    const displayPill = screen.getByRole('button', { name: 'DISPLAY' });
    await user.click(displayPill);

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith(expect.stringContaining('type=DISPLAY'));
    });
  });

  it('filters by availability', async () => {
    const user = userEvent.setup();
    render(<MarketplaceFilters q="" type="" available="" />);

    const select = screen.getByDisplayValue(/all/i);
    await user.selectOptions(select, 'available');

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith(expect.stringContaining('available=available'));
    });
  });

  it('clears all filters', async () => {
    const user = userEvent.setup();
    render(<MarketplaceFilters q="search" type="DISPLAY" available="available" />);

    const clearButton = screen.getByRole('button', { name: /clear/i });
    await user.click(clearButton);

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith('/marketplace');
    });
  });

  it('pre-fills search input with q param', () => {
    render(<MarketplaceFilters q="banner" type="" available="" />);
    const searchInput = screen.getByDisplayValue('banner');
    expect(searchInput).toBeInTheDocument();
  });

  it('highlights active type filter', () => {
    render(<MarketplaceFilters q="" type="DISPLAY" available="" />);
    const displayPill = screen.getByRole('button', { name: 'DISPLAY' });
    expect(displayPill).toHaveClass('bg-orange-600');
  });

  it('pre-fills availability select', () => {
    render(<MarketplaceFilters q="" type="" available="available" />);
    const select = screen.getByDisplayValue('available');
    expect(select).toBeInTheDocument();
  });

  it('removes type filter when clicking active pill', async () => {
    const user = userEvent.setup();
    render(<MarketplaceFilters q="" type="DISPLAY" available="" />);

    const displayPill = screen.getByRole('button', { name: 'DISPLAY' });
    await user.click(displayPill);

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith(expect.not.stringContaining('type=DISPLAY'));
    });
  });
});
