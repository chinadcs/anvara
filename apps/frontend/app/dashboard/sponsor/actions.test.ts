import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createCampaign, deleteCampaign, updateCampaign, updateCampaignStatus } from './actions';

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

describe('Sponsor Actions', () => {
  beforeEach(() => {
    mockFetch.mockClear();
  });

  describe('createCampaign', () => {
    it('successfully creates a campaign', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ id: 'new-campaign' }),
      });

      const formData = new FormData();
      formData.append('name', 'New Campaign');
      formData.append('budget', '50000');
      formData.append('startDate', '2024-06-01');
      formData.append('endDate', '2024-06-30');

      const result = await createCampaign({}, formData);

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/campaigns'),
        expect.objectContaining({
          method: 'POST',
        })
      );
      expect(result.success).toBe(true);
    });

    it('validates required fields', async () => {
      const formData = new FormData();
      formData.append('budget', '50000');

      const result = await createCampaign({}, formData);

      expect(result.error || result.fieldErrors).toBeDefined();
    });

    it('validates budget is positive', async () => {
      const formData = new FormData();
      formData.append('name', 'Test');
      formData.append('budget', '-1000');
      formData.append('startDate', '2024-06-01');
      formData.append('endDate', '2024-06-30');

      const result = await createCampaign({}, formData);

      expect(result.error || result.fieldErrors).toBeDefined();
    });

    it('validates end date is after start date', async () => {
      const formData = new FormData();
      formData.append('name', 'Test');
      formData.append('budget', '50000');
      formData.append('startDate', '2024-06-30');
      formData.append('endDate', '2024-06-01');

      const result = await createCampaign({}, formData);

      expect(result.error || result.fieldErrors).toBeDefined();
    });
  });

  describe('updateCampaign', () => {
    it('successfully updates a campaign', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ id: 'campaign-1' }),
      });

      const formData = new FormData();
      formData.append('name', 'Updated Campaign');
      formData.append('budget', '60000');
      formData.append('startDate', '2024-06-01');
      formData.append('endDate', '2024-06-30');
      formData.append('status', 'ACTIVE');

      const boundUpdate = updateCampaign.bind(null, 'campaign-1');
      const result = await boundUpdate({}, formData);

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/campaigns/campaign-1'),
        expect.objectContaining({
          method: 'PUT',
        })
      );
      expect(result.success).toBe(true);
    });
  });

  describe('deleteCampaign', () => {
    it('successfully deletes a campaign', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
      });

      const formData = new FormData();
      formData.append('id', 'campaign-1');

      const result = await deleteCampaign(formData);

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/campaigns/campaign-1'),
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
      formData.append('id', 'campaign-1');

      const result = deleteCampaign(formData);

      await expect(result).rejects.toThrow('Failed to delete campaign: 403');
    });
  });

  describe('updateCampaignStatus', () => {
    it('successfully updates campaign status', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
      });

      const result = await updateCampaignStatus('campaign-1', 'ACTIVE');

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/campaigns/campaign-1'),
        expect.objectContaining({
          method: 'PUT',
          body: JSON.stringify({ status: 'ACTIVE' }),
        })
      );
      expect(result.success).toBe(true);
    });

    it('accepts all valid status values', async () => {
      const statuses: Array<'ACTIVE' | 'PAUSED' | 'COMPLETED'> = ['ACTIVE', 'PAUSED', 'COMPLETED'];

      for (const status of statuses) {
        mockFetch.mockResolvedValueOnce({ ok: true });
        const result = await updateCampaignStatus('campaign-1', status);
        expect(result.success).toBe(true);
      }
    });

    it('returns error on failed status update', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 404,
      });

      const result = updateCampaignStatus('nonexistent', 'ACTIVE');

      await expect(result).rejects.toThrow('Failed to update campaign status: 404');
    });
  });
});
