import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Nav } from './nav';

vi.mock('next/navigation', () => ({
  usePathname: vi.fn().mockReturnValue('/marketplace'),
  useRouter: vi.fn().mockReturnValue({
    push: vi.fn(),
    refresh: vi.fn(),
  }),
}));

vi.mock('@/auth-client', () => ({
  authClient: {
    signOut: vi.fn().mockResolvedValue(undefined),
  },
}));

vi.mock('./auth-context', () => ({
  useAuth: vi.fn().mockReturnValue({
    user: null,
    role: null,
    sponsorId: null,
    publisherId: null,
    setUser: vi.fn(),
    setRole: vi.fn(),
    setSponsorId: vi.fn(),
    setPublisherId: vi.fn(),
  }),
}));

describe('Nav Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the Anvara logo', () => {
    render(<Nav />);
    expect(screen.getByText('Anvara')).toBeInTheDocument();
  });

  it('renders marketplace link', () => {
    render(<Nav />);
    expect(screen.getByText('Marketplace')).toBeInTheDocument();
  });

  it('shows login button when user is not authenticated', () => {
    render(<Nav />);
    expect(screen.getByText('Login')).toBeInTheDocument();
  });

  it('shows sponsor dashboard link when role is sponsor', async () => {
    const { useAuth } = await import('./auth-context');
    vi.mocked(useAuth).mockReturnValue({
      user: {
        id: 'user-1', name: 'Test User',
        createdAt: new Date(),
        updatedAt: new Date(),
        email: '',
        emailVerified: false
      },
      role: 'sponsor',
      sponsorId: 'sponsor-1',
      publisherId: null,
      setUser: vi.fn(),
      setRole: vi.fn(),
      setSponsorId: vi.fn(),
      setPublisherId: vi.fn(),
      refreshAuth: function (): Promise<void> {
        throw new Error('Function not implemented.');
      }
    });

    render(<Nav />);
    expect(screen.getByText('My Campaigns')).toBeInTheDocument();
  });

  it('shows publisher dashboard link when role is publisher', async () => {
    const { useAuth } = await import('./auth-context');
    vi.mocked(useAuth).mockReturnValue({
      user: {
        id: 'user-1', name: 'Test User',
        createdAt: new Date(),
        updatedAt: new Date(),
        email: '',
        emailVerified: false
      },
      role: 'publisher',
      sponsorId: null,
      publisherId: 'pub-1',
      setUser: vi.fn(),
      setRole: vi.fn(),
      setSponsorId: vi.fn(),
      setPublisherId: vi.fn(),
      refreshAuth: function (): Promise<void> {
        throw new Error('Function not implemented.');
      }
    });

    render(<Nav />);
    expect(screen.getByText('My Ad Slots')).toBeInTheDocument();
  });

  it('shows user name and role badge when authenticated', async () => {
    const { useAuth } = await import('./auth-context');
    vi.mocked(useAuth).mockReturnValue({
      user: {
        id: 'user-1', name: 'John Doe',
        createdAt: new Date(),
        updatedAt: new Date(),
        email: '',
        emailVerified: false
      },
      role: 'sponsor',
      sponsorId: 'sponsor-1',
      publisherId: null,
      setUser: vi.fn(),
      setRole: vi.fn(),
      setSponsorId: vi.fn(),
      setPublisherId: vi.fn(), refreshAuth: function (): Promise<void> {
        throw new Error('Function not implemented.');
      }
    });

    render(<Nav />);
    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText('sponsor', { selector: 'span' })).toBeInTheDocument();
  });

  it('shows sign out button when authenticated', async () => {
    const { useAuth } = await import('./auth-context');
    vi.mocked(useAuth).mockReturnValue({
      user: {
        id: 'user-1', name: 'Test User',
        createdAt: new Date(),
        updatedAt: new Date(),
        email: '',
        emailVerified: false
      },
      role: 'sponsor',
      sponsorId: 'sponsor-1',
      publisherId: null,
      setUser: vi.fn(),
      setRole: vi.fn(),
      setSponsorId: vi.fn(),
      setPublisherId: vi.fn(), refreshAuth: function (): Promise<void> {
        throw new Error('Function not implemented.');
      }
    });

    render(<Nav />);
    expect(screen.getByText('Sign out')).toBeInTheDocument();
  });

  it('toggles mobile menu on button click', () => {
    render(<Nav />);
    const menuButton = screen.getByRole('button', { name: /open menu/i });
    fireEvent.click(menuButton);

    // Menu should be open now
    expect(screen.getByText('Marketplace', { selector: 'a' })).toBeVisible();
  });

  it('closes mobile menu when clicking close button', () => {
    render(<Nav />);
    const menuButton = screen.getByRole('button', { name: /open menu/i });
    fireEvent.click(menuButton);

    const closeButton = screen.getByRole('button', { name: /close menu/i });
    fireEvent.click(closeButton);

    // Menu should be closed
    expect(screen.queryByRole('button', { name: /close menu/i })).not.toBeInTheDocument();
  });
});
