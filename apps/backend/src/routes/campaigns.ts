import { Router, type IRouter, type Response } from 'express';
import { AuthRequest, requireAuth } from '../auth.js';
import { prisma } from '../db.js';
import { getParam } from '../utils/helpers.js';

const router: IRouter = Router();

const VALID_STATUSES = [
  'DRAFT',
  'PENDING_REVIEW',
  'APPROVED',
  'ACTIVE',
  'PAUSED',
  'COMPLETED',
  'CANCELLED',
] as const;

type ValidStatus = (typeof VALID_STATUSES)[number];

interface CreateCampaignBody extends Omit<UpdateCampaignBody, 'status'> {
  name: string;
  budget: number;
  startDate: string;
  endDate: string;
}

interface UpdateCampaignBody {
  name?: string;
  description?: string;
  budget?: number;
  cpmRate?: number;
  cpcRate?: number;
  startDate?: string;
  endDate?: string;
  targetCategories?: string[];
  targetRegions?: string[];
  status?: ValidStatus;
}

router.use(requireAuth);

// GET /api/campaigns - List user's campaigns
router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const { sponsorId } = req.user!;

    if (!sponsorId) {
      res
        .status(403)
        .json({ error: 'Forbidden', message: 'Account is not linked to a sponsor profile' });
      return;
    }

    const { status } = req.query;

    const campaigns = await prisma.campaign.findMany({
      where: {
        sponsorId, // always scoped to the authenticated user's sponsor
        ...(status && { status: status as 'ACTIVE' | 'PAUSED' | 'COMPLETED' | 'DRAFT' }),
      },
      include: {
        sponsor: { select: { id: true, name: true, logo: true } },
        _count: { select: { creatives: true, placements: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(campaigns);
  } catch (error) {
    console.error('Error fetching campaigns:', error);
    res.status(500).json({ error: 'Internal server error', message: 'Failed to fetch campaigns' });
  }
});

// GET /api/campaigns/:id - Get single campaign with details
router.get('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const id = getParam(req.params.id);
    const { sponsorId } = req.user!;

    if (!id) {
      res.status(400).json({ error: 'Invalid campaign ID' });
      return;
    }

    if (!sponsorId) {
      res
        .status(403)
        .json({ error: 'Forbidden', message: 'Account is not linked to a sponsor profile' });
      return;
    }

    const campaign = await prisma.campaign.findUnique({
      where: { id },
      include: {
        sponsor: true,
        creatives: true,
        placements: {
          include: {
            adSlot: true,
            publisher: { select: { id: true, name: true, category: true } },
          },
        },
      },
    });

    if (!campaign) {
      res.status(404).json({ error: 'Campaign not found' });
      return;
    }

    if (campaign.sponsorId !== sponsorId) {
      res.status(403).json({ error: 'Forbidden', message: 'You do not own this campaign' });
      return;
    }

    res.json(campaign);
  } catch (error) {
    console.error('Error fetching campaign:', error);
    res.status(500).json({ error: 'Internal server error', message: 'Failed to fetch campaign' });
  }
});

// POST /api/campaigns - Create new campaign
router.post('/', async (req: AuthRequest, res: Response) => {
  try {
    const { sponsorId } = req.user!;

    if (!sponsorId) {
      res
        .status(403)
        .json({ error: 'Forbidden', message: 'Account is not linked to a sponsor profile' });
      return;
    }

    const {
      name,
      description,
      budget,
      cpmRate,
      cpcRate,
      startDate,
      endDate,
      targetCategories,
      targetRegions,
    } = req.body as CreateCampaignBody;

    if (!name || !startDate || !endDate || budget === undefined) {
      res.status(400).json({ error: 'name, budget, startDate, and endDate are required' });
      return;
    }

    if (typeof name !== 'string' || name.trim() === '') {
      res.status(400).json({ error: 'name must be a non-empty string' });
      return;
    }

    if (typeof budget !== 'number' || budget <= 0) {
      res.status(400).json({ error: 'budget must be a positive number' });
      return;
    }

    if (cpmRate !== undefined && (typeof cpmRate !== 'number' || cpmRate <= 0)) {
      res.status(400).json({ error: 'cpmRate must be a positive number' });
      return;
    }

    if (cpcRate !== undefined && (typeof cpcRate !== 'number' || cpcRate <= 0)) {
      res.status(400).json({ error: 'cpcRate must be a positive number' });
      return;
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      res.status(400).json({ error: 'startDate and endDate must be valid dates' });
      return;
    }

    if (end <= start) {
      res.status(400).json({ error: 'endDate must be after startDate' });
      return;
    }

    if (
      targetCategories !== undefined &&
      (!Array.isArray(targetCategories) || targetCategories.some((c) => typeof c !== 'string'))
    ) {
      res.status(400).json({ error: 'targetCategories must be an array of strings' });
      return;
    }

    if (
      targetRegions !== undefined &&
      (!Array.isArray(targetRegions) || targetRegions.some((r) => typeof r !== 'string'))
    ) {
      res.status(400).json({ error: 'targetRegions must be an array of strings' });
      return;
    }

    const campaign = await prisma.campaign.create({
      data: {
        name,
        description,
        budget,
        cpmRate,
        cpcRate,
        startDate: start,
        endDate: end,
        targetCategories: targetCategories ?? [],
        targetRegions: targetRegions ?? [],
        sponsorId,
      },
      include: {
        sponsor: { select: { id: true, name: true } },
      },
    });

    res.status(201).json(campaign);
  } catch (error) {
    console.error('Error creating campaign:', error);
    res.status(500).json({ error: 'Internal server error', message: 'Failed to create campaign' });
  }
});

// PUT /api/campaigns/:id - Update campaign
router.put('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const id = getParam(req.params.id);
    const { sponsorId } = req.user!;

    if (!id) {
      res.status(400).json({ error: 'Invalid campaign ID' });
      return;
    }

    if (!sponsorId) {
      res
        .status(403)
        .json({ error: 'Forbidden', message: 'Account is not linked to a sponsor profile' });
      return;
    }

    const existing = await prisma.campaign.findUnique({
      where: { id },
      select: { sponsorId: true },
    });

    if (!existing) {
      res.status(404).json({ error: 'Campaign not found' });
      return;
    }

    if (existing.sponsorId !== sponsorId) {
      res.status(403).json({ error: 'Forbidden', message: 'You do not own this campaign' });
      return;
    }

    const {
      name,
      description,
      budget,
      cpmRate,
      cpcRate,
      startDate,
      endDate,
      targetCategories,
      targetRegions,
      status,
    } = req.body as UpdateCampaignBody;

    if (name !== undefined && (typeof name !== 'string' || name.trim() === '')) {
      res.status(400).json({ error: 'name must be a non-empty string' });
      return;
    }

    if (budget !== undefined && (typeof budget !== 'number' || budget <= 0)) {
      res.status(400).json({ error: 'budget must be a positive number' });
      return;
    }

    if (cpmRate !== undefined && (typeof cpmRate !== 'number' || cpmRate <= 0)) {
      res.status(400).json({ error: 'cpmRate must be a positive number' });
      return;
    }

    if (cpcRate !== undefined && (typeof cpcRate !== 'number' || cpcRate <= 0)) {
      res.status(400).json({ error: 'cpcRate must be a positive number' });
      return;
    }

    let parsedStart: Date | undefined;
    let parsedEnd: Date | undefined;

    if (startDate !== undefined) {
      parsedStart = new Date(startDate);
      if (isNaN(parsedStart.getTime())) {
        res.status(400).json({ error: 'startDate must be a valid date' });
        return;
      }
    }

    if (endDate !== undefined) {
      parsedEnd = new Date(endDate);
      if (isNaN(parsedEnd.getTime())) {
        res.status(400).json({ error: 'endDate must be a valid date' });
        return;
      }
    }

    if (parsedStart && parsedEnd && parsedEnd <= parsedStart) {
      res.status(400).json({ error: 'endDate must be after startDate' });
      return;
    }

    if (
      targetCategories !== undefined &&
      (!Array.isArray(targetCategories) || targetCategories.some((c) => typeof c !== 'string'))
    ) {
      res.status(400).json({ error: 'targetCategories must be an array of strings' });
      return;
    }

    if (
      targetRegions !== undefined &&
      (!Array.isArray(targetRegions) || targetRegions.some((r) => typeof r !== 'string'))
    ) {
      res.status(400).json({ error: 'targetRegions must be an array of strings' });
      return;
    }

    if (status !== undefined && !VALID_STATUSES.includes(status)) {
      res
        .status(400)
        .json({ error: `status must be one of: ${VALID_STATUSES.join(', ')}` });
      return;
    }

    const campaign = await prisma.campaign.update({
      where: { id },
      data: {
        ...(name !== undefined && { name }),
        ...(description !== undefined && { description }),
        ...(budget !== undefined && { budget }),
        ...(cpmRate !== undefined && { cpmRate }),
        ...(cpcRate !== undefined && { cpcRate }),
        ...(parsedStart !== undefined && { startDate: parsedStart }),
        ...(parsedEnd !== undefined && { endDate: parsedEnd }),
        ...(targetCategories !== undefined && { targetCategories }),
        ...(targetRegions !== undefined && { targetRegions }),
        ...(status !== undefined && { status }),
      },
      include: {
        sponsor: { select: { id: true, name: true } },
      },
    });

    res.json(campaign);
  } catch (error) {
    console.error('Error updating campaign:', error);
    res.status(500).json({ error: 'Internal server error', message: 'Failed to update campaign' });
  }
});

// DELETE /api/campaigns/:id - Delete campaign
router.delete('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const id = getParam(req.params.id);
    const { sponsorId } = req.user!;

    if (!id) {
      res.status(400).json({ error: 'Invalid campaign ID' });
      return;
    }

    if (!sponsorId) {
      res
        .status(403)
        .json({ error: 'Forbidden', message: 'Account is not linked to a sponsor profile' });
      return;
    }

    const existing = await prisma.campaign.findUnique({
      where: { id },
      select: { sponsorId: true },
    });

    if (!existing) {
      res.status(404).json({ error: 'Campaign not found' });
      return;
    }

    if (existing.sponsorId !== sponsorId) {
      res.status(403).json({ error: 'Forbidden', message: 'You do not own this campaign' });
      return;
    }

    await prisma.campaign.delete({ where: { id } });

    res.status(204).send();
  } catch (error) {
    console.error('Error deleting campaign:', error);
    res.status(500).json({ error: 'Internal server error', message: 'Failed to delete campaign' });
  }
});

export default router;
