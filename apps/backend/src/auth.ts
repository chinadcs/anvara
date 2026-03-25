import { betterAuth } from 'better-auth';
import { type NextFunction, type Request, type Response } from 'express';
import { Pool } from 'pg';
import { prisma } from './db.js';
export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: 'SPONSOR' | 'PUBLISHER';
    sponsorId?: string;
    publisherId?: string;
  };
}

const connectionString = process.env.DATABASE_URL!;
const pool = new Pool({ connectionString });

export const auth = betterAuth({
  database: pool,
  secret: process.env.BETTER_AUTH_SECRET || 'fallback-secret-for-dev',
  baseURL: process.env.BETTER_AUTH_URL || 'http://localhost:3847',
  emailAndPassword: { enabled: true, minPasswordLength: 6 },
  advanced: { disableCSRFCheck: false },
});

export async function requireAuth(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const headers = new Headers(req.headers as Record<string, string>);

    const session = await auth.api.getSession({ headers });

    if (!session?.user) {
      res.status(401).json({ error: 'Unauthorized', message: 'No active session found' });
      return;
    }

    const [sponsor, publisher] = await Promise.all([
      prisma.sponsor.findUnique({
        where: { userId: session.user.id },
        select: { id: true },
      }),
      prisma.publisher.findUnique({
        where: { userId: session.user.id },
        select: { id: true },
      }),
    ]);

    if (!sponsor && !publisher) {
      res.status(403).json({ error: 'Forbidden', message: 'User has no associated role' });
      return;
    }

    req.user = {
      id: session.user.id,
      email: session.user.email,
      role: sponsor ? 'SPONSOR' : 'PUBLISHER',
      sponsorId: sponsor?.id,
      publisherId: publisher?.id,
    };

    next();
  } catch {
    res.status(401).json({ error: 'Unauthorized', message: 'Failed to verify session' });
  }
}
