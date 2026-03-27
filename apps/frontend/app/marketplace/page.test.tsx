import { AdSlot } from '@/lib/types';
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getAdSlots } from '@/lib/data/ad-slot-actions';
import MarketplacePage from './page';

vi.mock('@/auth', () => ({
  auth: {
    api: {
      getSession: vi.fn().mockResolvedValue({ user: { id: 'user-1' } }),
    },
  },
}));

vi.mock('@/lib/auth-helpers', () => ({
  getServerSession: vi.fn().mockResolvedValue({ user: { id: 'user-1' } }),
  getUserRole: vi.fn().mockResolvedValue({ role: 'sponsor', publisherId: null }),
}));

vi.mock('@/lib/data/ad-slot-actions', () => ({
  getAdSlots: vi.fn().mockResolvedValue([
    {
      id: 'slot-1',
      name: 'Header Banner',
      type: 'DISPLAY',
      basePrice: 150,
      isAvailable: true,
      publisherId: 'pub-1',
      publisher: { id: 'pub-1', name: 'Publisher 1' },
    },
  ]),
}));

vi.mock('./components/marketplace-filters', () => ({
  MarketplaceFilters: ({ q, type, available }: { q: string; type: string; available: string }) => (
    <div data-testid="filters">
      Search: {q}, Type: {type}, Available: {available}
    </div>
  ),
}));

vi.mock('./components/ad-slot-grid', () => ({
  AdSlotGrid: ({ adSlots }: { adSlots: AdSlot[] }) => (
    <div data-testid="grid">{adSlots.length} slots</div>
  ),
}));

vi.mock('./components/marketplace-pagination', () => ({
  MarketplacePagination: ({ page, totalPages }: { page: number; totalPages: number }) => (
    <div data-testid="pagination">
      Page {page} of {totalPages}
    </div>
  ),
}));

vi.mock('../components/newsletter-signup', () => ({
  default: () => <div data-testid="newsletter">Newsletter</div>,
}));

describe('Marketplace Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders marketplace header', async () => {
    render(await MarketplacePage({ searchParams: Promise.resolve({}) }));
    expect(screen.getByText(/browse ad slots/i)).toBeInTheDocument();
  });

  it('renders filters component', async () => {
    render(await MarketplacePage({ searchParams: Promise.resolve({}) }));
    expect(screen.getByTestId('filters')).toBeInTheDocument();
  });

  it('renders ad slot grid', async () => {
    render(await MarketplacePage({ searchParams: Promise.resolve({}) }));
    expect(screen.getByTestId('grid')).toBeInTheDocument();
  });

  it('renders pagination', async () => {
    render(await MarketplacePage({ searchParams: Promise.resolve({}) }));
    expect(screen.getByTestId('pagination')).toBeInTheDocument();
  });

  it('renders newsletter signup', async () => {
    render(await MarketplacePage({ searchParams: Promise.resolve({}) }));
    expect(screen.getByTestId('newsletter')).toBeInTheDocument();
  });

  it('displays available slots count', async () => {
    render(await MarketplacePage({ searchParams: Promise.resolve({}) }));
    expect(screen.getByText('available')).toBeInTheDocument();
  });

  it('filters by search query', async () => {
    render(
      await MarketplacePage({
        searchParams: Promise.resolve({ q: 'banner' }),
      })
    );
    expect(screen.getByText(/Search: banner/)).toBeInTheDocument();
  });

  it('filters by type', async () => {
    render(
      await MarketplacePage({
        searchParams: Promise.resolve({ type: 'DISPLAY' }),
      })
    );
    expect(screen.getByText(/Type: DISPLAY/)).toBeInTheDocument();
  });

  it('filters by availability', async () => {
    render(
      await MarketplacePage({
        searchParams: Promise.resolve({ available: 'available' }),
      })
    );
    expect(screen.getByText(/Available: available/)).toBeInTheDocument();
  });

  it('handles pagination', async () => {
    vi.mocked(getAdSlots).mockResolvedValueOnce(
      Array.from({ length: 10 }, (_, i) => ({
        id: `slot-${i}`,
        name: `Slot ${i}`,
        type: 'DISPLAY',
        basePrice: 100,
        isAvailable: true,
        publisherId: 'pub-1',
      }))
    );
    render(
      await MarketplacePage({
        searchParams: Promise.resolve({ page: '2' }),
      })
    );
    expect(screen.getByText(/Page 2/)).toBeInTheDocument();
  });
});
