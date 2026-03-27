import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createAdSlot, deleteAdSlot, updateAdSlot } from './actions';

const mockFetch = vi.fn();
global.fetch = mockFetch;

vi.mock('next/cache', () => ({
  revalidatePath: vi.fn(),
}));

vi.mock('next/headers', () => ({
  cookies: vi.fn().mockResolvedValue({
    toString: () => 'session=token123',
  }),
}));

describe('Publisher Actions', () => {
  beforeEach(() => {
    mockFetch.mockClear();
  });

  describe('createAdSlot', () => {
    it('successfully creates an ad slot', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ id: 'new-slot', name: 'New Slot' }),
      });

      const formData = new FormData();
      formData.append('name', 'Test Slot');
      formData.append('type', 'DISPLAY');
      formData.append('basePrice', '150');

      const result = await createAdSlot({}, formData);

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/ad-slots'),
        expect.objectContaining({
          method: 'POST',
        })
      );
      expect(result.success).toBe(true);
    });

    it('returns error on failed creation', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 400,
        json: async () => ({ error: 'Invalid data' }),
      });

      const formData = new FormData();
      formData.append('name', 'Test Slot');
      formData.append('type', 'DISPLAY');
      formData.append('basePrice', '150');

      const result = await createAdSlot({}, formData);

      expect(result.error).toBeDefined();
    });

    it('validates required fields', async () => {
      const formData = new FormData();
      formData.append('type', 'DISPLAY');

      const result = await createAdSlot({}, formData);

      // Should have field errors for missing name
      expect(result.error || result.fieldErrors).toBeDefined();
    });

    it('validates base price is positive', async () => {
      const formData = new FormData();
      formData.append('name', 'Test');
      formData.append('type', 'DISPLAY');
      formData.append('basePrice', '-100');

      const result = await createAdSlot({}, formData);

      expect(result.error || result.fieldErrors).toBeDefined();
    });

    it('handles network errors', async () => {
      mockFetch.mockRejectedValueOnce(new Error('Network error'));

      const formData = new FormData();
      formData.append('name', 'Test');
      formData.append('type', 'DISPLAY');
      formData.append('basePrice', '100');

      const result = await createAdSlot({}, formData);

      expect(result.error).toBeDefined();
    });
  });

  describe('updateAdSlot', () => {
    it('successfully updates an ad slot', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ id: 'slot-1', name: 'Updated Slot' }),
      });

      const formData = new FormData();
      formData.append('name', 'Updated Slot');
      formData.append('type', 'DISPLAY');
      formData.append('basePrice', '200');

      const boundUpdate = updateAdSlot.bind(null, 'slot-1');
      const result = await boundUpdate({}, formData);

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/ad-slots/slot-1'),
        expect.objectContaining({
          method: 'PUT',
        })
      );
      expect(result.success).toBe(true);
    });

    it('returns error on failed update', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 404,
        json: async () => ({ error: 'Not found' }),
      });

      const formData = new FormData();
      formData.append('name', 'Test Slot');
      formData.append('type', 'DISPLAY');
      formData.append('basePrice', '150');
      const boundUpdate = updateAdSlot.bind(null, 'nonexistent');
      const result = boundUpdate({}, formData);

      await expect(result).rejects.toThrow('Failed to update ad slot: 404');
    });
  });

  describe('deleteAdSlot', () => {
    it('successfully deletes an ad slot', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
      });

      const formData = new FormData();
      formData.append('id', 'slot-1');

      const result = await deleteAdSlot(formData);

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/ad-slots/slot-1'),
        expect.objectContaining({
          method: 'DELETE',
        })
      );
      expect(result.success).toBe(true);
    });

    it('returns error on failed deletion', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 403,
      });

      const formData = new FormData();
      formData.append('id', 'slot-1');

      const result = deleteAdSlot(formData);

      await expect(result).rejects.toThrow('Failed to delete ad slot: 403');
    });

    it('validates id is present', async () => {
      const formData = new FormData();

      const result = await deleteAdSlot(formData);

      expect(result.error).toBeDefined();
    });
  });
});
