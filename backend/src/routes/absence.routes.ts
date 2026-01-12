import { Router } from 'express';
import absenceController from '../controllers/absence.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { validate, createAbsenceRequestSchema, validateRequestSchema } from '../middleware/validation.middleware';
import { uploadMultiple } from '../middleware/upload.middleware';
import { uploadLimiter } from '../middleware/rate-limit.middleware';

const router = Router();

// Toutes les routes nécessitent une authentification
router.use(authenticate);

/**
 * @route   GET /api/absences/types
 * @desc    Récupérer les types d'absence disponibles
 * @access  Private
 */
router.get('/types', absenceController.getAbsenceTypes);

/**
 * @route   POST /api/absences
 * @desc    Créer une nouvelle demande d'absence
 * @access  Private
 */
router.post(
  '/',
  uploadLimiter,
  uploadMultiple('fichiersJoints', 3),
  validate(createAbsenceRequestSchema),
  absenceController.createRequest
);

/**
 * @route   GET /api/absences/my-requests
 * @desc    Récupérer mes demandes d'absence
 * @access  Private
 */
router.get('/my-requests', absenceController.getMyRequests);

/**
 * @route   GET /api/absences/:id
 * @desc    Récupérer une demande spécifique
 * @access  Private
 */
router.get('/:id', absenceController.getRequest);

/**
 * @route   GET /api/absences/validations/pending
 * @desc    Récupérer les demandes en attente de validation
 * @access  Private (Manager, Directeur, RH)
 */
router.get(
  '/validations/pending',
  authorize('MANAGER', 'DIRECTEUR', 'RH'),
  absenceController.getPendingValidations
);

/**
 * @route   POST /api/absences/:id/validate
 * @desc    Valider ou rejeter une demande
 * @access  Private (Manager, Directeur, RH)
 */
router.post(
  '/:id/validate',
  authorize('MANAGER', 'DIRECTEUR', 'RH'),
  validate(validateRequestSchema),
  absenceController.validateRequest
);

/**
 * @route   GET /api/absences/stats
 * @desc    Récupérer les statistiques d'absence
 * @access  Private (RH, Admin)
 */
router.get('/stats', authorize('RH', 'ADMIN'), absenceController.getStats);

export default router;






