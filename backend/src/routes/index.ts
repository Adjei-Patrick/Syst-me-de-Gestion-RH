import { Router } from 'express';
import authRoutes from './auth.routes';
import userRoutes from './user.routes';
import absenceRoutes from './absence.routes';
import notificationRoutes from './notification.routes';
import evaluationRoutes from './evaluation.routes';
import registrationRoutes from './registration.routes';

const router = Router();

/**
 * Routes principales de l'API
 */
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/absences', absenceRoutes);
router.use('/notifications', notificationRoutes);
router.use('/evaluations', evaluationRoutes);
router.use('/registration', registrationRoutes);

/**
 * Route de santé (health check)
 */
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'API AGROCI RH is running',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

export default router;



