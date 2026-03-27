import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { BookingPanel } from './booking-panel';

const { mockBookAdSlot, mockUnbookAdSlot } = vi.hoisted(() => ({
  mockBookAdSlot: vi.fn().mockResolvedValue({ success: true }),
  mockUnbookAdSlot: vi.fn().mockResolvedValue({ success: true }),
}));

vi.mock('@/lib/data/ad-slot-actions', () => ({
  bookAdSlot: mockBookAdSlot,
  unbookAdSlot: mockUnbookAdSlot,
}));

vi.mock('@/app/components/auth-context', () => ({
  useAuth: vi.fn().mockReturnValue({
    user: { id: 'sponsor-1', name: 'Test Sponsor' },
  }),
}));

vi.mock('@/app/components/toast', () => ({
  useToast: vi.fn().mockReturnValue({
    success: vi.fn(),
    error: vi.fn(),
  }),
}));

vi.mock('@/lib/analytics', () => ({
  trackBookingStarted: vi.fn(),
  trackBookingCompleted: vi.fn(),
  trackBookingFailed: vi.fn(),
  trackButtonClick: vi.fn(),
}));

describe('BookingPanel Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders booking form by default', () => {
    render(
      <BookingPanel
        adSlotId="slot-1"
        sponsorId="sponsor-1"
        sponsorName="Test Sponsor"
        price={150}
      />
    );
    expect(screen.getByRole('button', { name: /book this placement/i })).toBeInTheDocument();
  });

  it('displays company name field', () => {
    render(
      <BookingPanel
        adSlotId="slot-1"
        sponsorId="sponsor-1"
        sponsorName="Test Sponsor"
        price={150}
      />
    );
    expect(screen.getByText(/your company/i)).toBeInTheDocument();
  });

  it('displays message textarea', () => {
    render(
      <BookingPanel
        adSlotId="slot-1"
        sponsorId="sponsor-1"
        sponsorName="Test Sponsor"
        price={150}
      />
    );
    expect(screen.getByLabelText(/message to publisher/i)).toBeInTheDocument();
  });

  it('handles successful booking', async () => {
    const user = userEvent.setup();
    render(
      <BookingPanel
        adSlotId="slot-1"
        sponsorId="sponsor-1"
        sponsorName="Test Sponsor"
        price={150}
      />
    );

    const submitButton = screen.getByRole('button', { name: /book this placement/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(mockBookAdSlot).toHaveBeenCalledWith('slot-1', 'sponsor-1', undefined);
    });
  });

  it('shows success state after booking', async () => {
    const user = userEvent.setup();
    render(
      <BookingPanel
        adSlotId="slot-1"
        sponsorId="sponsor-1"
        sponsorName="Test Sponsor"
        price={150}
      />
    );

    const submitButton = screen.getByRole('button', { name: /book this placement/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/placement booked/i)).toBeInTheDocument();
    });
  });

  it('shows error alert on booking failure', async () => {
    mockBookAdSlot.mockResolvedValueOnce({ success: false, error: 'Already booked' });
    const user = userEvent.setup();

    render(
      <BookingPanel
        adSlotId="slot-1"
        sponsorId="sponsor-1"
        sponsorName="Test Sponsor"
        price={150}
      />
    );

    const submitButton = screen.getByRole('button', { name: /book this placement/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument();
    });
  });

  it('allows unbook after successful booking', async () => {
    const user = userEvent.setup();
    render(
      <BookingPanel
        adSlotId="slot-1"
        sponsorId="sponsor-1"
        sponsorName="Test Sponsor"
        price={150}
      />
    );

    const submitButton = screen.getByRole('button', { name: /book this placement/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /remove booking/i })).toBeInTheDocument();
    });

    const unbookLink = screen.getByRole('button', { name: /remove booking/i });
    await user.click(unbookLink);

    expect(mockUnbookAdSlot).toHaveBeenCalledWith('slot-1');
  });

  it('includes message in booking request', async () => {
    const user = userEvent.setup();
    render(
      <BookingPanel
        adSlotId="slot-1"
        sponsorId="sponsor-1"
        sponsorName="Test Sponsor"
        price={150}
      />
    );

    const messageInput = screen.getByLabelText(/message to publisher/i);
    await user.type(messageInput, 'Interested in this spot');

    const submitButton = screen.getByRole('button', { name: /book this placement/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(mockBookAdSlot).toHaveBeenCalledWith(
        'slot-1',
        'sponsor-1',
        'Interested in this spot'
      );
    });
  });
});
