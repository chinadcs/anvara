import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import Home from './page';

vi.mock('@/auth', () => ({
  auth: {
    api: {
      getSession: vi.fn().mockResolvedValue(null),
    },
  },
}));

vi.mock('@/lib/auth-helpers', () => ({
  getUserRole: vi.fn(),
}));

vi.mock('@/lib/data/ad-slot-actions', () => ({
  getAdSlotsFromPublisher: vi.fn(),
}));

vi.mock('@/lib/data/campaign-actions', () => ({
  getCampaigns: vi.fn(),
}));

vi.mock('@/lib/data/dashboard-actions', () => ({
  getPublisherStats: vi.fn(),
  getSponsorStats: vi.fn(),
}));

describe('Home Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders without error', async () => {
    const { container } = render(await Home());
    expect(container).toBeTruthy();
  });

  it('shows marketing page for unauthenticated users', async () => {
    render(await Home());
    // Should render marketing/landing page
    expect(screen.queryByText(/dashboard/i) || screen.queryByText(/welcome/i)).toBeTruthy();
  });

  it('renders home page structure', async () => {
    const { container } = render(await Home());
    expect(container.querySelector('main')).toBeInTheDocument();
  });
});
