import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MarketplaceFilters } from './marketplace-filters';

const { mockPush } = vi.hoisted(() => ({ mockPush: vi.fn() }));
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
    expect(screen.getByText('Display')).toBeInTheDocument();
    expect(screen.getByText('Video')).toBeInTheDocument();
    expect(screen.getByText('Newsletter')).toBeInTheDocument();
    expect(screen.getByText('Podcast')).toBeInTheDocument();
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

    const displayPill = screen.getByRole('button', { name: 'Display' });
    await user.click(displayPill);

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith(expect.stringContaining('type=DISPLAY'), expect.anything());
    });
  });

  it('filters by availability', async () => {
    const user = userEvent.setup();
    render(<MarketplaceFilters q="" type="" available="" />);

    const select = screen.getByDisplayValue(/all/i);
    await user.selectOptions(select, 'true');

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith(expect.stringContaining('available=true'), expect.anything());
    });
  });

  it('clears all filters', async () => {
    const user = userEvent.setup();
    render(<MarketplaceFilters q="search" type="DISPLAY" available="true" />);

    const clearButton = screen.getByRole('button', { name: /clear/i });
    await user.click(clearButton);

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith(expect.stringContaining('/marketplace'), expect.anything());
    });
  });

  it('pre-fills search input with q param', () => {
    render(<MarketplaceFilters q="banner" type="" available="" />);
    const searchInput = screen.getByDisplayValue('banner');
    expect(searchInput).toBeInTheDocument();
  });

  it('highlights active type filter', () => {
    render(<MarketplaceFilters q="" type="DISPLAY" available="" />);
    const displayPill = screen.getByRole('button', { name: 'Display' });
    expect(displayPill).toHaveClass('bg-orange-600');
  });

  it('pre-fills availability select', () => {
    render(<MarketplaceFilters q="" type="" available="true" />);
    const select = screen.getByDisplayValue('Available');
    expect(select).toBeInTheDocument();
  });

  it('removes type filter when clicking active pill', async () => {
    const user = userEvent.setup();
    render(<MarketplaceFilters q="" type="DISPLAY" available="" />);

    const displayPill = screen.getByRole('button', { name: 'Display' });
    await user.click(displayPill);

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith(expect.not.stringContaining('type=DISPLAY'), expect.anything());
    });
  });
});
