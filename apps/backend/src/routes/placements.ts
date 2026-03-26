import { Router, type IRouter, type Response } from 'express';
import { AuthRequest, requireAuth } from '../auth.js';
import { prisma } from '../db.js';
import { getParam } from '../utils/helpers.js';

const router: IRouter = Router();

router.use(requireAuth);
// GET /api/placements - List placements
router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const { publisherId, sponsorId } = req.user!;

    if (!publisherId && !sponsorId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const where = publisherId
      ? { publisherId }
      : { campaign: { sponsorId } };

    const placements = await prisma.placement.findMany({
      where,
      include: {
        campaign: { select: { id: true, name: true } },
        creative: { select: { id: true, name: true, type: true } },
        adSlot: { select: { id: true, name: true, type: true } },
        publisher: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(placements);
  } catch (error) {
    console.error('Error fetching placements:', error);
    res.status(500).json({ error: 'Failed to fetch placements' });
  }
});

router.get('/:adSlotId', async (req: AuthRequest, res: Response) => {
  try {
    const { publisherId, sponsorId } = req.user!;
    const adSlotId = getParam(req.params.adSlotId);

    if (!publisherId && !sponsorId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const where = publisherId
      ? { adSlotId, publisherId }
      : { adSlotId, campaign: { sponsorId } };

    const placements = await prisma.placement.findMany({
      where,
      include: {
        campaign: { select: { id: true, name: true } },
        creative: { select: { id: true, name: true, type: true } },
        adSlot: { select: { id: true, name: true, type: true } },
        publisher: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(placements);
  } catch (error) {
    console.error('Error fetching placements:', error);
    res.status(500).json({ error: 'Failed to fetch placements' });
  }
});

// POST /api/placements - Create new placement
router.post('/', async (req: AuthRequest, res: Response) => {
  try {
    const { publisherId } = req.user!;

    if (!publisherId) {
      return res.status(403).json({ error: 'Only publishers can create placements' });
    }

    const { campaignId, creativeId, adSlotId, agreedPrice, pricingModel, startDate, endDate } =
      req.body;

    if (!campaignId || !creativeId || !adSlotId || !publisherId || !agreedPrice) {
      res.status(400).json({
        error: 'campaignId, creativeId, adSlotId, publisherId, and agreedPrice are required',
      });
      return;
    }

    const placement = await prisma.placement.create({
      data: {
        campaignId,
        creativeId,
        adSlotId,
        publisherId,
        agreedPrice,
        pricingModel: pricingModel || 'CPM',
        startDate: new Date(startDate),
        endDate: new Date(endDate),
      },
      include: {
        campaign: { select: { name: true } },
        publisher: { select: { name: true } },
      },
    });

    res.status(201).json(placement);
  } catch (error) {
    console.error('Error creating placement:', error);
    res.status(500).json({ error: 'Failed to create placement' });
  }
});

export default router;
