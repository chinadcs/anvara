import { Router, type IRouter, type Response } from 'express';
import { AuthRequest, requireAuth } from '../auth.js';
import { prisma } from '../db.js';

const router: IRouter = Router();

router.use(requireAuth);

// GET /api/dashboard/stats - Get overall platform stats
router.get('/stats', async (req: AuthRequest, res: Response) => {
  try {
    const { publisherId, sponsorId } = req.user!;

    if (sponsorId) {
      // Sponsor metrics
      const [campaignsCount, activeCampaignsCount, totalSpent, placementAgg] = await Promise.all([
        prisma.campaign.count({ where: { sponsorId: sponsorId } }),
        prisma.campaign.count({
          where: {
            sponsorId: sponsorId,
            status: { in: ['ACTIVE', 'APPROVED'] },
          },
        }),
        prisma.campaign.aggregate({
          where: { sponsorId: sponsorId },
          _sum: { spent: true },
        }),
        prisma.placement.aggregate({
          where: { campaign: { sponsorId: sponsorId } },
          _sum: { impressions: true, clicks: true, conversions: true },
        }),
      ]);

      const activeCampaignsBudget = await prisma.campaign.aggregate({
        where: { sponsorId: sponsorId, status: 'ACTIVE' },
        _sum: { budget: true },
      });

      const spentSum = totalSpent._sum.spent ?? 0;
      const activeBudgetSum = activeCampaignsBudget._sum.budget ?? 0;
      const remainingBudget = Number(activeBudgetSum) - Number(spentSum);

      return res.json({
        totalCampaigns: campaignsCount,
        activeCampaigns: activeCampaignsCount,
        totalSpent: Number(spentSum),
        remainingBudget: remainingBudget,
        totalImpressions: placementAgg._sum.impressions || 0,
        totalClicks: placementAgg._sum.clicks || 0,
        totalConversions: placementAgg._sum.conversions || 0,
        meanCpm: placementAgg._sum.impressions
          ? (Number(spentSum) / (placementAgg._sum.impressions / 1000)).toFixed(2)
          : '0.00',
        meanCpc: placementAgg._sum.clicks
          ? (Number(spentSum) / placementAgg._sum.clicks).toFixed(2)
          : '0.00',
        meanCpa: placementAgg._sum.conversions
          ? (Number(spentSum) / placementAgg._sum.conversions).toFixed(2)
          : '0.00',
      });
    }

    if (publisherId) {
      // Publisher metrics
      const [adSlotsCount, activeAdSlotsCount, placementAgg, revenueAgg] = await Promise.all([
        prisma.adSlot.count({ where: { publisherId: publisherId } }),
        prisma.adSlot.count({ where: { publisherId: publisherId, isAvailable: true } }),
        prisma.placement.aggregate({
          where: { publisherId: publisherId },
          _sum: { impressions: true, clicks: true, conversions: true },
        }),
        prisma.placement.aggregate({
          where: { publisherId: publisherId, status: 'COMPLETED' },
          _sum: { agreedPrice: true },
        }),
      ]);

      return res.json({
        totalAdSlots: adSlotsCount,
        activeAdSlots: activeAdSlotsCount,
        totalImpressions: placementAgg._sum.impressions || 0,
        totalClicks: placementAgg._sum.clicks || 0,
        totalConversions: placementAgg._sum.conversions || 0,
        totalRevenue: revenueAgg._sum.agreedPrice || 0,
        meanCpm: placementAgg._sum.impressions
          ? (
              Number(revenueAgg._sum.agreedPrice || 0) /
              (placementAgg._sum.impressions / 1000)
            ).toFixed(2)
          : '0.00',
        meanCpc: placementAgg._sum.clicks
          ? (Number(revenueAgg._sum.agreedPrice || 0) / placementAgg._sum.clicks).toFixed(2)
          : '0.00',
        meanCpa: placementAgg._sum.conversions
          ? (Number(revenueAgg._sum.agreedPrice || 0) / placementAgg._sum.conversions).toFixed(2)
          : '0.00',
      });
    }
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard stats' });
  }
});

export default router;
