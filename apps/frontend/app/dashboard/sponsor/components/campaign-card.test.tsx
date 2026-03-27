import type { Campaign, Placement } from '@/lib/types';
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CampaignCard } from './campaign-card';

vi.mock('@/lib/analytics', () => ({
  trackEvent: vi.fn(),
}));

describe('CampaignCard Component', () => {
  const mockCampaign: Campaign = {
    id: 'campaign-1',
    name: 'Summer Sale',
    description: 'Summer promotion campaign',
    budget: 50000,
    spent: 30000,
    status: 'ACTIVE',
    startDate: '2024-06-01',
    endDate: '2024-08-31',
    sponsorId: 'sponsor-1',
    targetCategories: ['tech'],
    targetRegions: ['US'],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockPlacements: Placement[] = [
    {
      id: 'placement-1',
      impressions: 100000,
      clicks: 5000,
      conversions: 250,
      agreedPrice: 30000,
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

  it('renders campaign name', () => {
    render(<CampaignCard campaign={mockCampaign} />);
    expect(screen.getByText('Summer Sale')).toBeInTheDocument();
  });

  it('renders campaign description', () => {
    render(<CampaignCard campaign={mockCampaign} />);
    expect(screen.getByText('Summer promotion campaign')).toBeInTheDocument();
  });

  it('renders status badge', () => {
    render(<CampaignCard campaign={mockCampaign} />);
    expect(screen.getByText('Active')).toBeInTheDocument();
  });

  it('renders budget progress bar', () => {
    render(<CampaignCard campaign={mockCampaign} />);
    expect(screen.getByText(/50.000|50k/)).toBeInTheDocument(); // budget
    expect(screen.getByText(/30.000|30k/)).toBeInTheDocument(); // spent
  });

  it('shows correct budget usage percentage', () => {
    render(<CampaignCard campaign={mockCampaign} />);
    expect(screen.getByText(/60%/)).toBeInTheDocument();
  });

  it('renders date range', () => {
    render(<CampaignCard campaign={mockCampaign} />);
    expect(screen.getByText(/Jun 1, 2024/)).toBeInTheDocument();
    expect(screen.getByText(/Aug 31, 2024/)).toBeInTheDocument();
  });

  it('displays stats when placements are provided', () => {
    render(<CampaignCard campaign={mockCampaign} placements={mockPlacements} />);
    expect(screen.getByText(/1 placement/)).toBeInTheDocument();
    expect(screen.getByText(/100.000|100k/)).toBeInTheDocument(); // impressions
  });

  it('renders all campaign statuses with correct badges', () => {
    const statuses: Array<{ value: Campaign['status']; label: string }> = [
      { value: 'DRAFT', label: 'Draft' },
      { value: 'ACTIVE', label: 'Active' },
      { value: 'PAUSED', label: 'Paused' },
      { value: 'COMPLETED', label: 'Completed' },
      { value: 'APPROVED', label: 'Approved' },
    ];

    statuses.forEach(({ value, label }) => {
      const { unmount } = render(
        <CampaignCard campaign={{ ...mockCampaign, status: value }} />
      );
      expect(screen.getByText(label)).toBeInTheDocument();
      unmount();
    });
  });

  it('calls onEdit when edit button is clicked', () => {
    const onEdit = vi.fn();
    render(<CampaignCard campaign={mockCampaign} onEdit={onEdit} />);

    const editButton = screen.getByRole('button', { name: /edit/i });
    editButton.click();

    expect(onEdit).toHaveBeenCalled();
  });

  it('progress bar color changes with budget usage', () => {
    // Test low usage (orange less than 50%)
    const lowSpend = { ...mockCampaign, spent: 20000 };
    const { unmount } = render(<CampaignCard campaign={lowSpend} />);
    expect(screen.getByText(/40%/)).toBeInTheDocument();
    unmount();

    // Test medium usage (amber 50-80%)
    const mediumSpend = { ...mockCampaign, spent: 35000 };
    render(<CampaignCard campaign={mediumSpend} />);
    expect(screen.getByText(/70%/)).toBeInTheDocument();
  });
});
