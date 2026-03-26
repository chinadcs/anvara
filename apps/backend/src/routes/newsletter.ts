import { Router, type IRouter, type Request, type Response } from 'express';

const router: IRouter = Router();

// POST /api/newsletter/
router.post('/', (req: Request, res: Response) => {
  const { email } = req.body;

  if (!email) {
    res.status(400).json({
      error: 'email is required',
    });
    return;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    res.status(400).json({ error: 'Invalid email address' });
    return;
  }

  res.status(201).json({ success: true, message: 'Subscribed to newsletter' });
});

export default router;
