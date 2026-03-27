import type { AdSlot } from '@/lib/types';
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import PublisherDashboard from './page';

vi.mock('next/headers', () => ({
  headers: vi.fn().mockResolvedValue(new Headers()),
}));

vi.mock('next/navigation', () => ({
  redirect: vi.fn(),
}));

vi.mock('@/auth', () => ({
  auth: {
    api: {
      getSession: vi.fn().mockResolvedValue({ user: { id: 'user-1' } }),
    },
  },
}));

vi.mock('@/lib/auth-helpers', () => ({
  getUserRole: vi.fn().mockResolvedValue({ role: 'publisher', publisherId: 'pub-1' }),
}));

vi.mock('@/lib/data/ad-slot-actions', () => ({
  getAdSlotsFromPublisher: vi.fn().mockResolvedValue([
    {
      id: 'slot-1',
      name: 'Header Banner',
      type: 'DISPLAY',
      basePrice: 150,
      isAvailable: true,
      publisherId: 'pub-1',
    },
  ]),
}));

vi.mock('@/lib/data/placement-actions', () => ({
  getPlacements: vi.fn().mockResolvedValue([]),
}));

vi.mock('@/app/components/auth-context', () => ({
  useAuth: vi.fn(),
}));

vi.mock('./components/create-ad-slot-button', () => ({
  CreateAdSlotButton: () => <div data-testid="create-button">Create Button</div>,
}));

vi.mock('./components/ad-slot-list', () => ({
  AdSlotList: ({ adSlots }: { adSlots: AdSlot[] }) => (
    <div data-testid="ad-slot-list">{adSlots.length} slots</div>
  ),
}));

describe('Publisher Dashboard Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders publisher dashboard header', async () => {
    render(await PublisherDashboard());
    expect(screen.getByText(/publisher/i)).toBeInTheDocument();
  });

  it('renders my ad slots title', async () => {
    render(await PublisherDashboard());
    expect(screen.getByText(/my ad slots/i)).toBeInTheDocument();
  });

  it('renders create ad slot button', async () => {
    render(await PublisherDashboard());
    expect(screen.getByTestId('create-button')).toBeInTheDocument();
  });

  it('renders ad slot list', async () => {
    render(await PublisherDashboard());
    expect(screen.getByTestId('ad-slot-list')).toBeInTheDocument();
  });

  it('displays ad slot count', async () => {
    render(await PublisherDashboard());
    expect(screen.getByText(/1 slots/)).toBeInTheDocument();
  });
});
