import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import NewsletterSignup from './newsletter-signup';

vi.mock('@/lib/analytics', () => ({
  trackEvent: vi.fn(),
  AnalyticsEvents: {
    NEWSLETTER_SUBSCRIBED: 'NEWSLETTER_SUBSCRIBED',
  },
}));

vi.mock('./toast', () => ({
  useToast: vi.fn().mockReturnValue({
    success: vi.fn(),
    error: vi.fn(),
  }),
}));

vi.mock('@/lib/data/newsletter-action', () => ({
  requestNewsletter: vi.fn().mockResolvedValue(undefined),
}));

describe('NewsletterSignup Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the newsletter signup form', () => {
    render(<NewsletterSignup />);
    expect(screen.getByRole('textbox')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /subscribe/i })).toBeInTheDocument();
  });

  it('shows error for invalid email', async () => {
    const user = userEvent.setup();
    render(<NewsletterSignup />);

    const input = screen.getByRole('textbox');
    await user.type(input, 'invalid-email');

    const submitButton = screen.getByRole('button', { name: /subscribe/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/valid email address/i)).toBeInTheDocument();
    });
  });

  it('shows error message with aria-live alert', async () => {
    const user = userEvent.setup();
    render(<NewsletterSignup />);

    const input = screen.getByRole('textbox');
    await user.type(input, 'not-an-email');

    const submitButton = screen.getByRole('button', { name: /subscribe/i });
    await user.click(submitButton);

    await waitFor(() => {
      const errorElement = document.getElementById('newsletter-error');
      expect(errorElement).toHaveAttribute('role', 'alert');
    });
  });

  it('handles valid email submission', async () => {
    const user = userEvent.setup();
    render(<NewsletterSignup />);

    const input = screen.getByRole('textbox');
    await user.type(input, 'test@example.com');

    const submitButton = screen.getByRole('button', { name: /subscribe/i });
    await user.click(submitButton);

    // Should show loading state briefly
    expect(submitButton).toBeDisabled();

    await waitFor(() => {
      expect(screen.getByText(/you're in/i)).toBeInTheDocument();
    });
  });

  it('clears error when user corrects email', async () => {
    const user = userEvent.setup();
    render(<NewsletterSignup />);

    const input = screen.getByRole('textbox');
    await user.type(input, 'invalid');
    const submitButton = screen.getByRole('button', { name: /subscribe/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/valid email address/i)).toBeInTheDocument();
    });

    // Clear and type valid email
    await user.clear(input);
    await user.type(input, 'valid@example.com');

    // Error should be cleared
    expect(screen.queryByText(/valid email address/i)).not.toBeInTheDocument();
  });

  it('shows success state after successful submission', async () => {
    const user = userEvent.setup();
    render(<NewsletterSignup />);

    const input = screen.getByRole('textbox');
    await user.type(input, 'success@example.com');

    const submitButton = screen.getByRole('button', { name: /subscribe/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByRole('status')).toBeInTheDocument();
      expect(screen.getByText(/you're in/i)).toBeInTheDocument();
    });
  });

  it('tracks analytics on successful subscription', async () => {
    const { trackEvent } = await import('@/lib/analytics');
    const user = userEvent.setup();
    render(<NewsletterSignup />);

    const input = screen.getByRole('textbox');
    await user.type(input, 'track@example.com');

    const submitButton = screen.getByRole('button', { name: /subscribe/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(trackEvent).toHaveBeenCalled();
    });
  });
});
