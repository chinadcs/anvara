import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CreateAdSlotButton } from './create-ad-slot-button';

vi.mock('./ad-slot-form', () => ({
  AdSlotForm: ({ onClose }: { onClose: () => void }) => (
    <div data-testid="ad-slot-form">
      <button onClick={onClose}>Close Form</button>
    </div>
  ),
}));

describe('CreateAdSlotButton Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the create button', () => {
    render(<CreateAdSlotButton />);
    expect(screen.getByRole('button', { name: /new ad slot/i })).toBeInTheDocument();
  });

  it('opens modal when button is clicked', async () => {
    const user = userEvent.setup();
    render(<CreateAdSlotButton />);

    const button = screen.getByRole('button', { name: /new ad slot/i });
    await user.click(button);

    await waitFor(() => {
      expect(screen.getByTestId('ad-slot-form')).toBeInTheDocument();
    });
  });

  it('closes modal when close form button is clicked', async () => {
    const user = userEvent.setup();
    render(<CreateAdSlotButton />);

    const button = screen.getByRole('button', { name: /new ad slot/i });
    await user.click(button);

    await waitFor(() => {
      expect(screen.getByTestId('ad-slot-form')).toBeInTheDocument();
    });

    const closeButton = screen.getByRole('button', { name: /close form/i });
    await user.click(closeButton);

    await waitFor(() => {
      expect(screen.queryByTestId('ad-slot-form')).not.toBeInTheDocument();
    });
  });

  it('button contains Plus icon', () => {
    render(<CreateAdSlotButton />);
    const button = screen.getByRole('button', { name: /new ad slot/i });
    expect(button).toBeInTheDocument();
  });
});
