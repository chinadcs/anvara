import type { Campaign, Placement } from '@/lib/types';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CampaignList } from './campaign-list';

vi.mock('@/app/components/pagination', () => ({
  Pagination: ({ onPageChange, totalPages }: { onPageChange: (page: number) => void; totalPages: number }) => (
    <div data-testid="pagination">
      <button onClick={() => onPageChange(1)}>Page 1</button>
      <button onClick={() => onPageChange(2)}>Page 2</button>
      <span>{totalPages} pages</span>
    </div>
  ),
}));

vi.mock('./campaign-form', () => ({
  CampaignForm: ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) =>
    isOpen ? (
      <div data-testid="campaign-form">
        <button onClick={onClose}>Close</button>
      </div>
    ) : null,
}));


vi.mock('@next/third-parties/google', () => ({
  sendGAEvent: vi.fn(),
}));

vi.mock('../actions', () => ({
  createCampaign: vi.fn(),
  updateCampaign: vi.fn(),
  deleteCampaign: vi.fn(),
}));

vi.mock('@/app/components/toast', () => ({
  useToast: vi.fn().mockReturnValue({ success: vi.fn(), error: vi.fn() }),
}));

vi.mock('./campaign-card', () => ({
  CampaignCard: ({ campaign, onEdit }: { campaign: { id: string; name: string }; onEdit?: () => void }) => (
    <div data-testid={`campaign-card-${campaign.id}`}>
      <span>{campaign.name}</span>
      {onEdit && <button onClick={onEdit}>Edit</button>}
    </div>
  ),
}));

vi.mock('./campaign-form', () => ({
  CampaignForm: () => <div data-testid="campaign-form" />,
}));

describe('CampaignList Component', () => {
  const mockCampaigns: Campaign[] = [
    {
      id: 'campaign-1',
      name: 'Summer Sale',
      description: 'Summer campaign',
      budget: 50000,
      spent: 30000,
      status: 'ACTIVE',
      startDate: '2024-06-01',
      endDate: '2024-08-31',
      sponsorId: 'sponsor-1',
      targetCategories: [],
      targetRegions: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: 'campaign-2',
      name: 'Winter Sale',
      description: 'Winter campaign',
      budget: 30000,
      spent: 15000,
      status: 'PAUSED',
      startDate: '2024-12-01',
      endDate: '2024-12-31',
      sponsorId: 'sponsor-1',
      targetCategories: [],
      targetRegions: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  const mockPlacements: Placement[] = [];

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders empty state when no campaigns', () => {
    render(<CampaignList campaigns={[]} placements={mockPlacements} />);
    expect(screen.getByText(/no campaigns/i)).toBeInTheDocument();
  });

  it('renders search input', () => {
    render(<CampaignList campaigns={mockCampaigns} placements={mockPlacements} />);
    expect(screen.getByPlaceholderText(/search/i)).toBeInTheDocument();
  });

  it('renders status filter pills', () => {
    render(<CampaignList campaigns={mockCampaigns} placements={mockPlacements} />);
    expect(screen.getByText('Draft')).toBeInTheDocument();
    expect(screen.getByText('Active')).toBeInTheDocument();
    expect(screen.getByText('Paused')).toBeInTheDocument();
    expect(screen.getByText('Completed')).toBeInTheDocument();
  });

  it('renders campaign cards', () => {
    render(<CampaignList campaigns={mockCampaigns} placements={mockPlacements} />);
    expect(screen.getByText('Summer Sale')).toBeInTheDocument();
    expect(screen.getByText('Winter Sale')).toBeInTheDocument();
  });

  it('filters campaigns by search text', async () => {
    const user = userEvent.setup();
    render(<CampaignList campaigns={mockCampaigns} placements={mockPlacements} />);

    const searchInput = screen.getByPlaceholderText(/search/i);
    await user.type(searchInput, 'Summer');

    await waitFor(() => {
      expect(screen.getByText('Summer Sale')).toBeInTheDocument();
      expect(screen.queryByText('Winter Sale')).not.toBeInTheDocument();
    });
  });

  it('filters by status', async () => {
    const user = userEvent.setup();
    render(<CampaignList campaigns={mockCampaigns} placements={mockPlacements} />);

    const statusButtons = screen.getAllByText('Active');
    await user.click(statusButtons[0]);

    await waitFor(() => {
      expect(screen.getByText('Summer Sale')).toBeInTheDocument();
      expect(screen.queryByText('Winter Sale')).not.toBeInTheDocument();
    });
  });

  it('shows clear button when filters are active', async () => {
    const user = userEvent.setup();
    render(<CampaignList campaigns={mockCampaigns} placements={mockPlacements} />);

    const searchInput = screen.getByPlaceholderText(/search/i);
    await user.type(searchInput, 'Summer');

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /clear/i })).toBeInTheDocument();
    });
  });

  it('renders pagination', () => {
    render(<CampaignList campaigns={mockCampaigns} placements={mockPlacements} />);
    expect(screen.getByTestId('pagination')).toBeInTheDocument();
  });
});
