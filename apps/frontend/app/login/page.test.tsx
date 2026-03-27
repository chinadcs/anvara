import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import LoginPage from './page';

vi.mock('@/auth-client', () => ({
  authClient: {
    signIn: {
      email: vi.fn().mockResolvedValue({ data: { user: { id: 'user-1' } } }),
    },
  },
}));

vi.mock('@/lib/auth-helpers', () => ({
  getUserRole: vi.fn().mockResolvedValue({ role: 'sponsor', sponsorId: 'sponsor-1' }),
}));

vi.mock('@/app/components/auth-context', () => ({
  useAuth: vi.fn().mockReturnValue({
    setUser: vi.fn(),
    setRole: vi.fn(),
    setSponsorId: vi.fn(),
    setPublisherId: vi.fn(),
  }),
}));

vi.mock('@/app/components/toast', () => ({
  useToast: vi.fn().mockReturnValue({
    success: vi.fn(),
    error: vi.fn(),
  }),
}));

vi.mock('@/lib/analytics', () => ({
  trackEvent: vi.fn(),
}));

vi.mock('next/navigation', () => ({
  useRouter: vi.fn().mockReturnValue({
    push: vi.fn(),
    refresh: vi.fn(),
  }),
}));

describe('Login Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders login page', () => {
    render(<LoginPage />);
    expect(screen.getByText(/sign in to anvara/i)).toBeInTheDocument();
  });

  it('renders role toggle (sponsor/publisher)', () => {
    render(<LoginPage />);
    expect(screen.getByRole('button', { name: /^sponsor$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^publisher$/i })).toBeInTheDocument();
  });

  it('displays sponsor credentials by default', () => {
    render(<LoginPage />);
    expect(screen.getByText('sponsor@example.com')).toBeInTheDocument();
  });

  it('switches to publisher credentials when publisher is selected', async () => {
    const user = userEvent.setup();
    render(<LoginPage />);

    const publisherButton = screen.getByRole('button', { name: /^publisher$/i });
    await user.click(publisherButton);

    await waitFor(() => {
      expect(screen.getByText('publisher@example.com')).toBeInTheDocument();
    });
  });

  it('displays password field', () => {
    render(<LoginPage />);
    expect(screen.getByText(/^password$/i)).toBeInTheDocument();
  });

  it('renders submit button', () => {
    render(<LoginPage />);
    expect(screen.getByRole('button', { name: /continue/i })).toBeInTheDocument();
  });

  it('shows loading state while signing in', async () => {
    const user = userEvent.setup();
    render(<LoginPage />);

    const submitButton = screen.getByRole('button', { name: /continue/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(submitButton).toBeDisabled();
    });
  });

  it('handles successful login for sponsor', async () => {
    const user = userEvent.setup();
    render(<LoginPage />);

    const submitButton = screen.getByRole('button', { name: /continue/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.queryByText(/error/i)).not.toBeInTheDocument();
    });
  });

  it('handles unsuccessful login', async () => {
    const { authClient } = await import('@/auth-client');
    vi.mocked(authClient.signIn.email).mockResolvedValueOnce(
      { data: null, error: { message: 'Invalid credentials' } } as never
    );

    const user = userEvent.setup();
    render(<LoginPage />);

    const submitButton = screen.getByRole('button', { name: /continue/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument();
    });
  });

  it('shows error message when login fails', async () => {
    const { authClient } = await import('@/auth-client');
    vi.mocked(authClient.signIn.email).mockResolvedValueOnce(
      { data: null, error: { message: 'Network error' } } as never
    );

    const user = userEvent.setup();
    render(<LoginPage />);

    const submitButton = screen.getByRole('button', { name: /continue/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument();
    });
  });
});
