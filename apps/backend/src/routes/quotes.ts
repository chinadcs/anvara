import { Router, type IRouter, type Request, type Response } from 'express';
import { isValidEmail } from '../utils/helpers';

const router: IRouter = Router();

// POST /api/quotes/request
router.post('/request', (req: Request, res: Response) => {
  const { adSlotId, email, companyName, phone, budget, goals, timeline, requirements } = req.body;

  if (!adSlotId || !email || !companyName || !goals || !budget || !timeline) {
    res.status(400).json({
      error: 'adSlotId, email, companyName, goals, budget, and timeline are required',
    });
    return;
  }

  if (!isValidEmail(email)) {
    res.status(400).json({ error: 'Invalid email address' });
    return;
  }

  const quoteId = `QR-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

  console.log('[Quote Request]', {
    quoteId,
    adSlotId,
    email,
    companyName,
    budget,
    timeline,
    phone,
    requirements,
  });

  res.status(201).json({ success: true, quoteId });
});

export default router;
