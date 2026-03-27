import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ResetButton } from './reset-button';

const { mockUnbookAdSlot } = vi.hoisted(() => ({
  mockUnbookAdSlot: vi.fn().mockResolvedValue({ success: true }),
}));

vi.mock('@/lib/data/ad-slot-actions', () => ({
  unbookAdSlot: mockUnbookAdSlot,
}));

describe('ResetButton Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders reset button', () => {
    render(<ResetButton adSlotId="slot-1" />);
    expect(screen.getByRole('button', { name: /reset/i })).toBeInTheDocument();
  });

  it('calls unbookAdSlot on click', async () => {
    const user = userEvent.setup();
    render(<ResetButton adSlotId="slot-1" />);

    const button = screen.getByRole('button', { name: /reset/i });
    await user.click(button);

    await waitFor(() => {
      expect(mockUnbookAdSlot).toHaveBeenCalledWith('slot-1');
    });
  });

  it('shows loading state while pending', async () => {
    mockUnbookAdSlot.mockImplementationOnce(() => new Promise(() => {}));
    const user = userEvent.setup();
    render(<ResetButton adSlotId="slot-1" />);

    const button = screen.getByRole('button', { name: /reset/i });
    await user.click(button);

    // Should show spinner icon and "Resetting..." text
    await waitFor(() => {
      expect(screen.getByText(/resetting/i)).toBeInTheDocument();
    });
  });

  it('disables button while pending', async () => {
    mockUnbookAdSlot.mockImplementationOnce(() => new Promise(() => {}));
    const user = userEvent.setup();
    render(<ResetButton adSlotId="slot-1" />);

    const button = screen.getByRole('button', { name: /reset/i });
    await user.click(button);

    await waitFor(() => {
      expect(button).toBeDisabled();
    });
  });

  it('renders with orange text color', () => {
    render(<ResetButton adSlotId="slot-1" />);
    const button = screen.getByRole('button', { name: /reset/i });
    expect(button).toHaveClass('text-orange-600');
  });
});
