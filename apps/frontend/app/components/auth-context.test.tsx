import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider, useAuth } from './auth-context';

// Mock the modules before importing
vi.mock('@/auth-client');
vi.mock('@/lib/auth-helpers');
vi.mock('better-auth', () => ({
  logger: {
    error: vi.fn(),
  },
}));

// Mock the auth module to prevent DATABASE_URL requirement
vi.mock('@/auth', () => ({
  auth: {},
}));

// Test component that uses the auth context
function TestComponent() {
  const { user, role, sponsorId, publisherId } = useAuth();
  return (
    <div>
      <div data-testid="user-id">{user?.id || 'no-user'}</div>
      <div data-testid="role">{role || 'no-role'}</div>
      <div data-testid="sponsor-id">{sponsorId || 'no-sponsor'}</div>
      <div data-testid="publisher-id">{publisherId || 'no-publisher'}</div>
    </div>
  );
}

describe('AuthProvider and useAuth Hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const mockUser = {
    id: 'user-1',
    name: 'Test User',
    email: 'test@example.com',
    createdAt: new Date(),
    updatedAt: new Date(),
    emailVerified: false
  };

  it('renders children correctly', () => {
    render(
      <AuthProvider
        initialUser={null}
        initialRole={null}
        initialSponsorId={null}
        initialPublisherId={null}
      >
        <div>Test Content</div>
      </AuthProvider>
    );

    expect(screen.getByText('Test Content')).toBeInTheDocument();
  });

  it('provides initial values to context', () => {
    render(
      <AuthProvider
        initialUser={mockUser}
        initialRole="sponsor"
        initialSponsorId="sponsor-1"
        initialPublisherId={null}
      >
        <TestComponent />
      </AuthProvider>
    );

    expect(screen.getByTestId('user-id')).toHaveTextContent('user-1');
    expect(screen.getByTestId('role')).toHaveTextContent('sponsor');
    expect(screen.getByTestId('sponsor-id')).toHaveTextContent('sponsor-1');
    expect(screen.getByTestId('publisher-id')).toHaveTextContent('no-publisher');
  });

  it('throws error when useAuth is used outside AuthProvider', () => {
    function ComponentWithoutProvider() {
      useAuth();
      return <div>Test</div>;
    }

    // Suppress console.error for this test
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => { });

    expect(() => {
      render(<ComponentWithoutProvider />);
    }).toThrow('useAuth must be used within an AuthProvider');

    consoleErrorSpy.mockRestore();
  });

  it('can provide null initial auth state', () => {
    render(
      <AuthProvider
        initialUser={null}
        initialRole={null}
        initialSponsorId={null}
        initialPublisherId={null}
      >
        <TestComponent />
      </AuthProvider>
    );

    expect(screen.getByTestId('user-id')).toHaveTextContent('no-user');
    expect(screen.getByTestId('role')).toHaveTextContent('no-role');
  });

  it('supports sponsor role', () => {
    render(
      <AuthProvider
        initialUser={mockUser}
        initialRole="sponsor"
        initialSponsorId="sponsor-1"
        initialPublisherId={null}
      >
        <TestComponent />
      </AuthProvider>
    );

    expect(screen.getByTestId('role')).toHaveTextContent('sponsor');
    expect(screen.getByTestId('sponsor-id')).toHaveTextContent('sponsor-1');
  });

  it('supports publisher role', () => {
    render(
      <AuthProvider
        initialUser={mockUser}
        initialRole="publisher"
        initialSponsorId={null}
        initialPublisherId="pub-1"
      >
        <TestComponent />
      </AuthProvider>
    );

    expect(screen.getByTestId('role')).toHaveTextContent('publisher');
    expect(screen.getByTestId('publisher-id')).toHaveTextContent('pub-1');
  });

  it('can have both sponsorId and publisherId', () => {
    render(
      <AuthProvider
        initialUser={mockUser}
        initialRole="sponsor"
        initialSponsorId="sponsor-1"
        initialPublisherId="pub-1"
      >
        <TestComponent />
      </AuthProvider>
    );

    expect(screen.getByTestId('sponsor-id')).toHaveTextContent('sponsor-1');
    expect(screen.getByTestId('publisher-id')).toHaveTextContent('pub-1');
  });

  it('renders provider without crashing', () => {
    const { container } = render(
      <AuthProvider
        initialUser={null}
        initialRole={null}
        initialSponsorId={null}
        initialPublisherId={null}
      >
        <div>Content</div>
      </AuthProvider>
    );

    expect(container).toBeTruthy();
  });
});
