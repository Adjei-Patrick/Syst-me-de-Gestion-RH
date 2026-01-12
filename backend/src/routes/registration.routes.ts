import { Router } from 'express';
import registrationController from '../controllers/registration.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();

// Route publique (sans authentification)
router.post('/register', registrationController.createRegistration);

// Routes protégées (RH et ADMIN uniquement)
router.get(
  '/requests',
  authenticate,
  authorize('RH', 'ADMIN'),
  registrationController.getAllRegistrations
);

router.get(
  '/requests/stats',
  authenticate,
  authorize('RH', 'ADMIN'),
  registrationController.getRegistrationStats
);

router.get(
  '/requests/:id',
  authenticate,
  authorize('RH', 'ADMIN'),
  registrationController.getRegistrationById
);

router.post(
  '/requests/:id/validate',
  authenticate,
  authorize('RH', 'ADMIN'),
  registrationController.validateRegistration
);

router.delete(
  '/requests/:id',
  authenticate,
  authorize('RH', 'ADMIN'),
  registrationController.deleteRegistration
);

export default router;






