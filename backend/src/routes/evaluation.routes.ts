import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.middleware';
import * as evaluationController from '../controllers/evaluation.controller';

const router = Router();

// Toutes les routes nécessitent une authentification
router.use(authenticate);

/**
 * @route   GET /api/evaluations/campaigns/active
 * @desc    Récupérer les campagnes actives
 * @access  Tous les utilisateurs authentifiés
 */
router.get('/campaigns/active', evaluationController.getActiveCampaigns);

/**
 * @route   GET /api/evaluations/campaigns/:id
 * @desc    Récupérer une campagne par ID
 * @access  Tous les utilisateurs authentifiés
 */
router.get('/campaigns/:id', evaluationController.getCampaignById);

/**
 * @route   GET /api/evaluations/my-evaluations
 * @desc    Récupérer mes évaluations
 * @access  Tous les utilisateurs authentifiés
 */
router.get('/my-evaluations', evaluationController.getMyEvaluations);

/**
 * @route   POST /api/evaluations/submit
 * @desc    Soumettre une évaluation
 * @access  Tous les utilisateurs authentifiés
 */
router.post('/submit', evaluationController.submitEvaluation);

/**
 * @route   GET /api/evaluations/campaigns/:id/stats
 * @desc    Récupérer les statistiques d'une campagne
 * @access  RH, Admin
 */
router.get(
  '/campaigns/:id/stats',
  authorize(['RH', 'ADMIN']),
  evaluationController.getCampaignStats
);

/**
 * @route   POST /api/evaluations/campaigns
 * @desc    Créer une campagne d'évaluation
 * @access  RH, Admin
 */
router.post(
  '/campaigns',
  authorize(['RH', 'ADMIN']),
  evaluationController.createCampaign
);

/**
 * @route   PUT /api/evaluations/campaigns/:id/launch
 * @desc    Lancer une campagne
 * @access  RH, Admin
 */
router.put(
  '/campaigns/:id/launch',
  authorize(['RH', 'ADMIN']),
  evaluationController.launchCampaign
);

/**
 * @route   PUT /api/evaluations/campaigns/:id/close
 * @desc    Clôturer une campagne
 * @access  RH, Admin
 */
router.put(
  '/campaigns/:id/close',
  authorize(['RH', 'ADMIN']),
  evaluationController.closeCampaign
);

export default router;





