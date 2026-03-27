import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CreateCampaignButton } from './create-campaign-button';

vi.mock('./campaign-form', () => ({
  CampaignForm: ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) =>
    isOpen ? (
      <div data-testid="campaign-form">
        <button onClick={onClose}>Close</button>
      </div>
    ) : null,
}));

describe('CreateCampaignButton Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the create button', () => {
    render(<CreateCampaignButton />);
    expect(screen.getByRole('button', { name: /new campaign/i })).toBeInTheDocument();
  });

  it('opens form modal when button is clicked', async () => {
    const user = userEvent.setup();
    render(<CreateCampaignButton />);

    const button = screen.getByRole('button', { name: /new campaign/i });
    await user.click(button);

    await waitFor(() => {
      expect(screen.getByTestId('campaign-form')).toBeInTheDocument();
    });
  });

  it('closes form modal when close is called', async () => {
    const user = userEvent.setup();
    render(<CreateCampaignButton />);

    const button = screen.getByRole('button', { name: /new campaign/i });
    await user.click(button);

    await waitFor(() => {
      expect(screen.getByTestId('campaign-form')).toBeInTheDocument();
    });

    const closeButton = screen.getByRole('button', { name: /close/i });
    await user.click(closeButton);

    await waitFor(() => {
      expect(screen.queryByTestId('campaign-form')).not.toBeInTheDocument();
    });
  });
});
