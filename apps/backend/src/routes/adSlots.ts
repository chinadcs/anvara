import { Router, type IRouter, type Response } from 'express';
import { AuthRequest, requireAuth } from '../auth.js';
import { prisma } from '../db.js';
import { getParam } from '../utils/helpers.js';

const router: IRouter = Router();

router.use(requireAuth);

const VALID_SLOT_TYPES = ['DISPLAY', 'VIDEO', 'NATIVE', 'NEWSLETTER', 'PODCAST'] as const;
type AdSlotType = (typeof VALID_SLOT_TYPES)[number];

interface CreateAdSlotBody {
  name: string;
  description?: string;
  type: AdSlotType;
  basePrice: number;
  position?: string;
  width?: number;
  height?: number;
  cpmFloor?: number;
}

interface UpdateAdSlotBody {
  name?: string;
  description?: string;
  type?: AdSlotType;
  basePrice?: number;
  position?: string;
  width?: number;
  height?: number;
  cpmFloor?: number;
  isAvailable?: boolean;
}

// GET /api/ad-slots - List ad slots
// - Publishers: returns only their own slots
// - Sponsors: returns all available slots (marketplace browsing)
router.get('/', async (req: AuthRequest, res: Response) => {
  const { publisherId, sponsorId } = req.user!;
  const { type, available } = req.query;

  try {
    if (publisherId) {
      const adSlots = await prisma.adSlot.findMany({
        where: {
          publisherId,
          ...(type && { type: type as AdSlotType }),
          ...(available === 'true' && { isAvailable: true }),
        },
        include: {
          publisher: { select: { id: true, name: true, category: true, monthlyViews: true } },
          _count: { select: { placements: true } },
        },
        orderBy: { basePrice: 'desc' },
      });
      res.json(adSlots);
      return;
    }

    if (sponsorId) {
      const adSlots = await prisma.adSlot.findMany({
        where: {
          isAvailable: true,
          ...(type && { type: type as AdSlotType }),
        },
        include: {
          publisher: { select: { id: true, name: true, category: true, monthlyViews: true } },
          _count: { select: { placements: true } },
        },
        orderBy: { basePrice: 'desc' },
      });
      res.json(adSlots);
      return;
    }

    res
      .status(403)
      .json({ error: 'Forbidden: account is not linked to a publisher or sponsor profile' });
  } catch (error) {
    console.error('Error fetching ad slots:', error);
    res.status(500).json({ error: 'Internal server error', message: 'Failed to fetch ad slots' });
  }
});

// GET /api/ad-slots/:id - Get single ad slot with details
router.get('/:id', async (req: AuthRequest, res: Response) => {
  const id = getParam(req.params.id);
  const { publisherId } = req.user!;

  if (!id) {
    res.status(400).json({ error: 'Invalid ad slot ID' });
    return;
  }

  if (!publisherId) {
    res
      .status(403)
      .json({ error: 'Forbidden', message: 'Account is not linked to a publisher profile' });
    return;
  }

  const adSlot = await prisma.adSlot.findUnique({
    where: { id },
    include: {
      publisher: true,
      placements: {
        include: {
          campaign: { select: { id: true, name: true, status: true } },
        },
      },
    },
  });

  if (!adSlot) {
    res.status(404).json({ error: 'Ad slot not found' });
    return;
  }

  if (adSlot.publisherId !== publisherId) {
    res.status(403).json({ error: 'Forbidden', message: 'You do not own this ad slot' });
    return;
  }

  res.json(adSlot);
});

// POST /api/ad-slots - Create new ad slot
router.post('/', async (req: AuthRequest, res: Response) => {
  const { publisherId } = req.user!;

  if (!publisherId) {
    res
      .status(403)
      .json({ error: 'Forbidden', message: 'Account is not linked to a publisher profile' });
    return;
  }

  const { name, description, type, basePrice, position, width, height, cpmFloor } =
    req.body as CreateAdSlotBody;

  if (!name || !type || basePrice === undefined) {
    res.status(400).json({ error: 'name, type, and basePrice are required' });
    return;
  }

  if (typeof name !== 'string' || name.trim() === '') {
    res.status(400).json({ error: 'name must be a non-empty string' });
    return;
  }

  if (!VALID_SLOT_TYPES.includes(type as AdSlotType)) {
    res.status(400).json({ error: `type must be one of: ${VALID_SLOT_TYPES.join(', ')}` });
    return;
  }

  if (typeof basePrice !== 'number' || basePrice <= 0) {
    res.status(400).json({ error: 'basePrice must be a positive number' });
    return;
  }

  if (width !== undefined && (!Number.isInteger(width) || width <= 0)) {
    res.status(400).json({ error: 'width must be a positive integer' });
    return;
  }

  if (height !== undefined && (!Number.isInteger(height) || height <= 0)) {
    res.status(400).json({ error: 'height must be a positive integer' });
    return;
  }

  if (cpmFloor !== undefined && (typeof cpmFloor !== 'number' || cpmFloor <= 0)) {
    res.status(400).json({ error: 'cpmFloor must be a positive number' });
    return;
  }

  const adSlot = await prisma.adSlot.create({
    data: {
      name,
      description,
      type,
      basePrice,
      position,
      width,
      height,
      cpmFloor,
      publisherId,
    },
    include: {
      publisher: { select: { id: true, name: true } },
    },
  });

  res.status(201).json(adSlot);
});

// PUT /api/ad-slots/:id - Update ad slot details
router.put('/:id', async (req: AuthRequest, res: Response) => {
  const id = getParam(req.params.id);
  const { publisherId } = req.user!;

  if (!id) {
    res.status(400).json({ error: 'Invalid ad slot ID' });
    return;
  }

  if (!publisherId) {
    res
      .status(403)
      .json({ error: 'Forbidden', message: 'Account is not linked to a publisher profile' });
    return;
  }

  const existing = await prisma.adSlot.findUnique({
    where: { id },
    select: { publisherId: true },
  });

  if (!existing) {
    res.status(404).json({ error: 'Ad slot not found' });
    return;
  }

  if (existing.publisherId !== publisherId) {
    res.status(403).json({ error: 'Forbidden', message: 'You do not own this ad slot' });
    return;
  }

  const { name, description, type, basePrice, position, width, height, cpmFloor, isAvailable } =
    req.body as UpdateAdSlotBody;

  if (name !== undefined && (typeof name !== 'string' || name.trim() === '')) {
    res.status(400).json({ error: 'name must be a non-empty string' });
    return;
  }

  if (type !== undefined && !VALID_SLOT_TYPES.includes(type as AdSlotType)) {
    res.status(400).json({ error: `type must be one of: ${VALID_SLOT_TYPES.join(', ')}` });
    return;
  }

  if (basePrice !== undefined && (typeof basePrice !== 'number' || basePrice <= 0)) {
    res.status(400).json({ error: 'basePrice must be a positive number' });
    return;
  }

  if (width !== undefined && (!Number.isInteger(width) || width <= 0)) {
    res.status(400).json({ error: 'width must be a positive integer' });
    return;
  }

  if (height !== undefined && (!Number.isInteger(height) || height <= 0)) {
    res.status(400).json({ error: 'height must be a positive integer' });
    return;
  }

  if (cpmFloor !== undefined && (typeof cpmFloor !== 'number' || cpmFloor <= 0)) {
    res.status(400).json({ error: 'cpmFloor must be a positive number' });
    return;
  }

  const adSlot = await prisma.adSlot.update({
    where: { id },
    data: {
      ...(name !== undefined && { name }),
      ...(description !== undefined && { description }),
      ...(type !== undefined && { type }),
      ...(basePrice !== undefined && { basePrice }),
      ...(position !== undefined && { position }),
      ...(width !== undefined && { width }),
      ...(height !== undefined && { height }),
      ...(cpmFloor !== undefined && { cpmFloor }),
      ...(isAvailable !== undefined && { isAvailable }),
    },
    include: {
      publisher: { select: { id: true, name: true } },
    },
  });

  res.json(adSlot);
});

// DELETE /api/ad-slots/:id - Delete ad slot
router.delete('/:id', async (req: AuthRequest, res: Response) => {
  const id = getParam(req.params.id);
  const { publisherId } = req.user!;

  if (!id) {
    res.status(400).json({ error: 'Invalid ad slot ID' });
    return;
  }

  if (!publisherId) {
    res
      .status(403)
      .json({ error: 'Forbidden', message: 'Account is not linked to a publisher profile' });
    return;
  }

  const existing = await prisma.adSlot.findUnique({
    where: { id },
    select: { publisherId: true },
  });

  if (!existing) {
    res.status(404).json({ error: 'Ad slot not found' });
    return;
  }

  if (existing.publisherId !== publisherId) {
    res.status(403).json({ error: 'Forbidden', message: 'You do not own this ad slot' });
    return;
  }

  await prisma.adSlot.delete({ where: { id } });

  res.status(204).send();
});

// POST /api/ad-slots/:id/book - Book an ad slot (simplified booking flow)
// This marks the slot as unavailable and creates a simple booking record
router.post('/:id/book', async (req: AuthRequest, res: Response) => {
  try {
    const id = getParam(req.params.id);
    const { sponsorId } = req.user!;

    if (!sponsorId) {
      res
        .status(403)
        .json({ error: 'Forbidden', message: 'Account is not linked to a sponsor profile' });
      return;
    }

    const { message } = req.body;

    const adSlot = await prisma.adSlot.findUnique({
      where: { id },
      include: { publisher: true },
    });

    if (!adSlot) {
      res.status(404).json({ error: 'Ad slot not found' });
      return;
    }

    if (!adSlot.isAvailable) {
      res.status(400).json({ error: 'Ad slot is no longer available' });
      return;
    }

    const updatedSlot = await prisma.adSlot.update({
      where: { id },
      data: { isAvailable: false },
      include: {
        publisher: { select: { id: true, name: true } },
      },
    });

    console.log(`Ad slot ${id} booked by sponsor ${sponsorId}. Message: ${message || 'None'}`);

    res.json({
      success: true,
      message: 'Ad slot booked successfully!',
      adSlot: updatedSlot,
    });
  } catch (error) {
    console.error('Error booking ad slot:', error);
    res.status(500).json({ error: 'Failed to book ad slot' });
  }
});

// POST /api/ad-slots/:id/unbook - Reset ad slot to available (for testing)
router.post('/:id/unbook', async (req: AuthRequest, res: Response) => {
  try {
    const id = getParam(req.params.id);

    const updatedSlot = await prisma.adSlot.update({
      where: { id },
      data: { isAvailable: true },
      include: {
        publisher: { select: { id: true, name: true } },
      },
    });

    res.json({
      success: true,
      message: 'Ad slot is now available again',
      adSlot: updatedSlot,
    });
  } catch (error) {
    console.error('Error unbooking ad slot:', error);
    res.status(500).json({ error: 'Failed to unbook ad slot' });
  }
});

export default router;
