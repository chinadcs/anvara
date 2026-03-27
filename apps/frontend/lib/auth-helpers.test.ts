import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getServerSession, getUserRole } from './auth-helpers';

const mockFetch = vi.fn();
global.fetch = mockFetch;

// Mock the auth and headers modules
vi.mock('@/auth', () => ({
  auth: {
    api: {
      getSession: vi.fn(),
    },
  },
}));

vi.mock('next/dist/server/request/headers', () => ({
  headers: vi.fn(),
}));

describe('Auth Helpers', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    mockFetch.mockClear();
  });

  describe('getUserRole', () => {
    it('fetches user role successfully', async () => {
      const mockRoleData = {
        role: 'sponsor',
        sponsorId: 'sponsor-123',
        name: 'Test Sponsor',
      };
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockRoleData,
      });

      const result = await getUserRole('user-123');

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/auth/role/user-123'),
        expect.objectContaining({
          cache: 'no-store',
        })
      );
      expect(result).toEqual(mockRoleData);
    });

    it('returns null role when user not found', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
      });

      const result = await getUserRole('nonexistent-user');

      expect(result).toEqual({ role: null });
    });

    it('returns null role on fetch error', async () => {
      mockFetch.mockRejectedValueOnce(new Error('Network error'));

      const result = await getUserRole('user-123');

      expect(result).toEqual({ role: null });
    });

    it('handles publisher role', async () => {
      const mockRoleData = {
        role: 'publisher',
        publisherId: 'pub-123',
        name: 'Test Publisher',
      };
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockRoleData,
      });

      const result = await getUserRole('user-456');

      expect(result.role).toBe('publisher');
      expect(result.publisherId).toBe('pub-123');
    });

    it('uses no-store cache strategy', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ role: null }),
      });

      await getUserRole('user-123');

      expect(mockFetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          cache: 'no-store',
        })
      );
    });
  });

  describe('getServerSession', () => {
    it('returns session from auth API', async () => {
      const { auth } = await import('@/auth');
      const mockSession = {
        user: {
          id: 'user-123',
          email: 'test@example.com',
        },
        session: {
          token: 'session-token',
        },
      };
      // @ts-expect-error Mock doesn't need full ReadonlyHeaders interface
      vi.mocked(auth.api.getSession).mockResolvedValueOnce(mockSession);

      const result = await getServerSession();

      expect(result).toEqual(mockSession);
    });

    it('handles null session (not authenticated)', async () => {
      const { auth } = await import('@/auth');
      vi.mocked(auth.api.getSession).mockResolvedValueOnce(null);

      const result = await getServerSession();

      expect(result).toBeNull();
    });

    it('calls auth.api.getSession with headers', async () => {
      const { auth } = await import('@/auth');
      const { headers } = await import('next/dist/server/request/headers');

      const mockHeadersValue = new Map([['authorization', 'Bearer token']]);
      // @ts-expect-error Mock doesn't need full ReadonlyHeaders interface
      vi.mocked(headers).mockResolvedValueOnce(mockHeadersValue);
      vi.mocked(auth.api.getSession).mockResolvedValueOnce(null);

      await getServerSession();

      expect(auth.api.getSession).toHaveBeenCalledWith({
        headers: mockHeadersValue,
      });
    });
  });
});
