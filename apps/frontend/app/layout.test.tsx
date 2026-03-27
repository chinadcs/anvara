import { render, screen } from '@testing-library/react';
import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import RootLayout from './layout';

vi.mock('@/auth', () => ({
  auth: {
    api: {
      getSession: vi.fn().mockResolvedValue({ user: { id: 'user-1' } }),
    },
  },
}));

vi.mock('@/lib/auth-helpers', () => ({
  getUserRole: vi.fn().mockResolvedValue({ role: 'sponsor', sponsorId: 'sponsor-1' }),
}));

vi.mock('./components/auth-context', () => ({
  AuthProvider: ({ children }: { children: React.ReactNode }) => <div data-testid="auth-provider">{children}</div>,
}));

vi.mock('./components/analytics-provider', () => ({
  AnalyticsProvider: ({ children }: { children: React.ReactNode }) => <div data-testid="analytics-provider">{children}</div>,
}));

vi.mock('./components/toast', () => ({
  ToastProvider: ({ children }: { children: React.ReactNode }) => <div data-testid="toast-provider">{children}</div>,
}));

vi.mock('./components/nav', () => ({
  Nav: () => <nav data-testid="nav">Navigation</nav>,
}));

vi.mock('next/font/google', () => ({
  DM_Sans: {
    className: 'dm-sans',
    variable: '--font-dm-sans',
  },
  Syne: {
    className: 'syne',
    variable: '--font-syne',
  },
}));

describe('Root Layout', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders AuthProvider', async () => {
    render(
      <RootLayout>
        <div data-testid="test-child">Test Content</div>
      </RootLayout>
    );
    expect(screen.getByTestId('auth-provider')).toBeInTheDocument();
  });

  it('renders AnalyticsProvider', async () => {
    render(
      <RootLayout>
        <div data-testid="test-child">Test Content</div>
      </RootLayout>
    );
    expect(screen.getByTestId('analytics-provider')).toBeInTheDocument();
  });

  it('renders ToastProvider', async () => {
    render(
      <RootLayout>
        <div data-testid="test-child">Test Content</div>
      </RootLayout>
    );
    expect(screen.getByTestId('toast-provider')).toBeInTheDocument();
  });

  it('renders Nav component', async () => {
    render(
      <RootLayout>
        <div data-testid="test-child">Test Content</div>
      </RootLayout>
    );
    expect(screen.getByTestId('nav')).toBeInTheDocument();
  });

  it('renders children', async () => {
    render(
      <RootLayout>
        <div data-testid="test-child">Test Content</div>
      </RootLayout>
    );
    expect(screen.getByTestId('test-child')).toBeInTheDocument();
  });
});
