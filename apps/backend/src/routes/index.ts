import { Router, type IRouter } from 'express';
import adSlotsRoutes from './adSlots.js';
import authRoutes from './auth.js';
import campaignsRoutes from './campaigns.js';
import dashboardRoutes from './dashboard.js';
import healthRoutes from './health.js';
import newsletterRoutes from './newsletter.js';
import placementsRoutes from './placements.js';
import publishersRoutes from './publishers.js';
import quotesRoutes from './quotes.js';
import sponsorsRoutes from './sponsors.js';

const router: IRouter = Router();

// Mount all routes
router.use('/auth', authRoutes);
router.use('/sponsors', sponsorsRoutes);
router.use('/publishers', publishersRoutes);
router.use('/campaigns', campaignsRoutes);
router.use('/ad-slots', adSlotsRoutes);
router.use('/placements', placementsRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/health', healthRoutes);
router.use('/quotes', quotesRoutes);
router.use('/newsletter', newsletterRoutes);

export default router;
