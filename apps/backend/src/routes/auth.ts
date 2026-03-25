import { Router, type IRouter, type Request, type Response } from 'express';
import { AuthRequest, requireAuth } from '../auth.js'; // Adjust the import path as needed
import { prisma } from '../db.js';
import { getParam } from '../utils/helpers.js';

const router: IRouter = Router();

// NOTE: Authentication is handled by Better Auth on the frontend
// This route is kept for any backend-specific auth utilities

// POST /api/auth/login - Placeholder (Better Auth handles login via frontend)
router.post('/login', async (_req: Request, res: Response) => {
  res.status(400).json({
    error: 'Use the frontend login at /login instead',
    hint: 'Better Auth handles authentication via the Next.js frontend',
  });
});

// GET /api/auth/me - Get the current authenticated user
router.get('/me', requireAuth, (req: AuthRequest, res: Response) => {
  res.json(req.user);
});

// GET /api/auth/role/:userId - Get user role based on Sponsor/Publisher records
router.get('/role/:userId', async (req: Request, res: Response) => {
  try {
    const userId = getParam(req.params.userId);

    const [sponsor, publisher] = await Promise.all([
      prisma.sponsor.findUnique({
        where: { userId },
        select: { id: true, name: true },
      }),
      prisma.publisher.findUnique({
        where: { userId },
        select: { id: true, name: true },
      }),
    ]);

    if (!sponsor && !publisher) {
      res.json({ role: null });
    }

    res.json({
      role: sponsor ? 'sponsor' : 'publisher',
      sponsorId: sponsor?.id,
      publisherId: publisher?.id,
      name: sponsor?.name || publisher?.name,
    });
  } catch (error) {
    console.error('Error fetching user role:', error);
    res.status(500).json({ error: 'Failed to fetch user role' });
  }
});

export default router;
