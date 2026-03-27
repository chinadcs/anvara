import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CampaignForm } from './campaign-form';
import type { Campaign } from '@/lib/types';

vi.mock('@/app/dashboard/sponsor/actions', () => ({
  createCampaign: vi.fn().mockResolvedValue({ success: true }),
  updateCampaign: vi.fn().mockResolvedValue({ success: true }),
}));

vi.mock('@/app/components/toast', () => ({
  useToast: vi.fn().mockReturnValue({
    success: vi.fn(),
    error: vi.fn(),
  }),
}));

vi.mock('@/lib/analytics', () => ({
  trackEvent: vi.fn(),
  trackCampaignCreated: vi.fn(),
  trackCampaignUpdated: vi.fn(),
}));

describe('CampaignForm Component', () => {
  const mockCampaign: Campaign = {
    id: 'campaign-1',
    name: 'Test Campaign',
    description: 'Test description',
    budget: 10000,
    spent: 5000,
    status: 'ACTIVE',
    startDate: '2024-06-01',
    endDate: '2024-06-30',
    sponsorId: 'sponsor-1',
    targetCategories: [],
    targetRegions: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('does not render when isOpen is false', () => {
    const { container } = render(
      <CampaignForm isOpen={false} onClose={vi.fn()} />
    );
    expect(container.firstChild).toBeNull();
  });

  it('renders when isOpen is true', () => {
    render(<CampaignForm isOpen={true} onClose={vi.fn()} />);
    expect(screen.getByText(/new campaign/i)).toBeInTheDocument();
  });

  it('renders form title for create mode', () => {
    render(<CampaignForm isOpen={true} onClose={vi.fn()} />);
    expect(screen.getByText(/create campaign/i)).toBeInTheDocument();
  });

  it('renders form title for edit mode', () => {
    render(
      <CampaignForm
        isOpen={true}
        onClose={vi.fn()}
        campaign={mockCampaign}
      />
    );
    expect(screen.getByText(/edit campaign/i)).toBeInTheDocument();
  });

  it('closes modal when escape key is pressed', async () => {
    const onClose = vi.fn();
    render(<CampaignForm isOpen={true} onClose={onClose} />);

    fireEvent.keyDown(document, { key: 'Escape', code: 'Escape' });

    await waitFor(() => {
      expect(onClose).toHaveBeenCalled();
    });
  });

  it('closes modal when backdrop is clicked', async () => {
    const onClose = vi.fn();
    const { container } = render(
      <CampaignForm isOpen={true} onClose={onClose} />
    );

    const backdrop = container.querySelector('[role="presentation"]');
    if (backdrop) {
      fireEvent.click(backdrop);
      await waitFor(() => {
        expect(onClose).toHaveBeenCalled();
      });
    }
  });

  it('pre-fills form fields in edit mode', () => {
    render(
      <CampaignForm
        isOpen={true}
        onClose={vi.fn()}
        campaign={mockCampaign}
      />
    );

    expect(screen.getByDisplayValue('Test Campaign')).toBeInTheDocument();
    expect(screen.getByDisplayValue('10000')).toBeInTheDocument();
  });

  it('renders required form fields', () => {
    render(<CampaignForm isOpen={true} onClose={vi.fn()} />);

    expect(screen.getByLabelText(/name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/budget/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/start date/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/end date/i)).toBeInTheDocument();
  });

  it('renders optional fields', () => {
    render(<CampaignForm isOpen={true} onClose={vi.fn()} />);

    expect(screen.getByLabelText(/description/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/cpm rate/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/cpc rate/i)).toBeInTheDocument();
  });

  it('submits create form with valid data', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<CampaignForm isOpen={true} onClose={onClose} />);

    const nameInput = screen.getByLabelText(/name/i);
    const budgetInput = screen.getByLabelText(/budget/i);
    const startDateInput = screen.getByLabelText(/start date/i);
    const endDateInput = screen.getByLabelText(/end date/i);

    await user.type(nameInput, 'New Campaign');
    await user.type(budgetInput, '25000');
    await user.type(startDateInput, '2024-07-01');
    await user.type(endDateInput, '2024-07-31');

    const submitButton = screen.getByRole('button', { name: /create/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(onClose).toHaveBeenCalled();
    });
  });
});
