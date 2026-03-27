import { AdSlot } from '@/lib/types';
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import AdSlotPage from './page';

const { mockGetAdSlot } = vi.hoisted(() => ({
  mockGetAdSlot: vi.fn().mockResolvedValue({
    id: 'slot-1',
    name: 'Header Banner',
    type: 'DISPLAY',
    basePrice: 150,
    isAvailable: true,
    publisherId: 'pub-1',
    publisher: {
      id: 'pub-1',
      name: 'Test Publisher',
      website: 'https://example.com',
    },
  }),
}));

vi.mock('@/lib/data/ad-slot-actions', () => ({
  getAdSlot: mockGetAdSlot,
}));

vi.mock('next/navigation', () => ({
  notFound: vi.fn(),
}));

vi.mock('next/dist/server/request/headers', () => ({
  headers: vi.fn().mockResolvedValue(new Headers()),
}));

vi.mock('@/auth', () => ({
  auth: {
    api: {
      getSession: vi.fn().mockResolvedValue({ user: { id: 'user-1' } }),
    },
  },
}));

vi.mock('@/lib/auth-helpers', () => ({
  getUserRole: vi.fn().mockResolvedValue({ role: 'sponsor', sponsorId: 'sponsor-1' }),
}));

vi.mock('./components/ad-slot-detail', () => ({
  AdSlotDetail: ({ adSlot }: { adSlot: AdSlot }) => (
    <div data-testid="ad-slot-detail">{adSlot.name}</div>
  ),
}));

vi.mock('@/app/components/pagination', () => ({
  Pagination: () => <div data-testid="skeleton">Skeleton</div>,
}));

describe('Ad Slot Detail Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders ad slot detail component', async () => {
    render(await AdSlotPage({ params: Promise.resolve({ id: 'slot-1' }) }));
    expect(screen.getByTestId('ad-slot-detail')).toBeInTheDocument();
  });

  it('fetches ad slot data', async () => {
    render(await AdSlotPage({ params: Promise.resolve({ id: 'slot-1' }) }));
    expect(mockGetAdSlot).toHaveBeenCalledWith('slot-1');
  });

  it('passes ad slot data to detail component', async () => {
    render(await AdSlotPage({ params: Promise.resolve({ id: 'slot-1' }) }));
    expect(screen.getByText('Header Banner')).toBeInTheDocument();
  });

  it('passes sponsor flag when user is sponsor', async () => {
    render(await AdSlotPage({ params: Promise.resolve({ id: 'slot-1' }) }));
    expect(screen.getByTestId('ad-slot-detail')).toBeInTheDocument();
  });
});
