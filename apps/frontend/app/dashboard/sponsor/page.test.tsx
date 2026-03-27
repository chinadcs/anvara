import { Campaign } from '@/lib/types';
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import SponsorDashboard from './page';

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
  getUserRole: vi.fn().mockResolvedValue({ role: 'sponsor', sponsorId: 'sponsor-1' }),
}));

vi.mock('@/lib/data/placement-actions', () => ({
  getPlacements: vi.fn().mockResolvedValue([]),
}));

vi.mock('@/lib/data/campaign-actions', () => ({
  getCampaigns: vi.fn().mockResolvedValue([
    {
      id: 'campaign-1',
      name: 'Test Campaign',
      budget: 50000,
      spent: 30000,
      status: 'ACTIVE',
      startDate: '2024-06-01',
      endDate: '2024-06-30',
      sponsorId: 'sponsor-1',
      targetCategories: [],
      targetRegions: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ]),
}));

vi.mock('@/lib/data/dashboard-actions', () => ({
  getSponsorStats: vi.fn().mockResolvedValue({
    totalCampaigns: 5,
    activeCampaigns: 3,
    totalSpent: 100000,
    remainingBudget: 50000,
    totalImpressions: 500000,
    totalClicks: 25000,
    totalConversions: 250,
    meanCpm: '200.00',
    meanCpc: '4.00',
    meanCpa: '400.00',
  }),
}));

vi.mock('./components/create-campaign-button', () => ({
  CreateCampaignButton: () => <div data-testid="create-button">Create Button</div>,
}));

vi.mock('./components/campaign-list', () => ({
  CampaignList: ({ campaigns }: { campaigns: Campaign[] }) => (
    <div data-testid="campaign-list">{campaigns.length} campaigns</div>
  ),
}));

describe('Sponsor Dashboard Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders sponsor dashboard header', async () => {
    render(await SponsorDashboard());
    expect(screen.getByText(/sponsor/i)).toBeInTheDocument();
  });

  it('renders my campaigns title', async () => {
    render(await SponsorDashboard());
    expect(screen.getByText(/my campaigns/i)).toBeInTheDocument();
  });

  it('renders create campaign button', async () => {
    render(await SponsorDashboard());
    expect(screen.getByTestId('create-button')).toBeInTheDocument();
  });

  it('renders campaign list', async () => {
    render(await SponsorDashboard());
    expect(screen.getByTestId('campaign-list')).toBeInTheDocument();
  });

  it('displays campaign count', async () => {
    render(await SponsorDashboard());
    expect(screen.getByText(/1 campaigns/)).toBeInTheDocument();
  });
});
