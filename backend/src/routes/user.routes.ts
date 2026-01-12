import { Router } from 'express';
import userController from '../controllers/user.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { validate, completeProfileSchema, emergencyContactSchema } from '../middleware/validation.middleware';
import { uploadSingle } from '../middleware/upload.middleware';
import { uploadLimiter } from '../middleware/rate-limit.middleware';

const router = Router();

// Toutes les routes nécessitent une authentification
router.use(authenticate);

/**
 * @route   POST /api/users/profile/complete
 * @desc    Compléter le profil utilisateur
 * @access  Private
 */
router.post('/profile/complete', validate(completeProfileSchema), userController.completeProfile);

/**
 * @route   PUT /api/users/profile
 * @desc    Mettre à jour le profil principal
 * @access  Private
 */
router.put('/profile', userController.updateProfile);

/**
 * @route   POST /api/users/profile/photo
 * @desc    Télécharger une photo de profil
 * @access  Private
 */
router.post(
  '/profile/photo',
  uploadLimiter,
  uploadSingle('photo'),
  userController.uploadPhoto
);

/**
 * @route   POST /api/users/emergency-contacts
 * @desc    Ajouter un contact d'urgence
 * @access  Private
 */
router.post(
  '/emergency-contacts',
  validate(emergencyContactSchema),
  userController.addEmergencyContact
);

/**
 * @route   PUT /api/users/emergency-contacts/:id
 * @desc    Mettre à jour un contact d'urgence
 * @access  Private
 */
router.put('/emergency-contacts/:id', userController.updateEmergencyContact);

/**
 * @route   DELETE /api/users/emergency-contacts/:id
 * @desc    Supprimer un contact d'urgence
 * @access  Private
 */
router.delete('/emergency-contacts/:id', userController.deleteEmergencyContact);

/**
 * @route   GET /api/users/leave-balance
 * @desc    Récupérer le solde de congés
 * @access  Private
 */
router.get('/leave-balance', userController.getLeaveBalance);

/**
 * @route   GET /api/users/team
 * @desc    Récupérer l'équipe (pour managers)
 * @access  Private (Manager, Directeur)
 */
router.get('/team', authorize('MANAGER', 'DIRECTEUR'), userController.getTeam);

/**
 * @route   GET /api/users/employees
 * @desc    Récupérer tous les employés
 * @access  Private (RH, Admin)
 */
router.get('/employees', authorize('RH', 'ADMIN'), userController.getAllEmployees);

/**
 * @route   GET /api/users/hr-stats
 * @desc    Récupérer les statistiques RH
 * @access  Private (RH, Admin)
 */
router.get('/hr-stats', authorize('RH', 'ADMIN'), userController.getHRStats);

/**
 * @route   GET /api/users/new-employees
 * @desc    Récupérer les nouveaux employés (profils récemment complétés)
 * @access  Private (RH, Admin)
 */
router.get('/new-employees', authorize('RH', 'ADMIN'), userController.getNewEmployees);

/**
 * @route   GET /api/users/:id/details
 * @desc    Récupérer les détails d'un employé
 * @access  Private (RH, Admin)
 */
router.get('/:id/details', authorize('RH', 'ADMIN'), userController.getEmployeeDetails);

/**
 * @route   POST /api/users/create
 * @desc    Créer un nouvel utilisateur
 * @access  Private (RH, Admin)
 */
router.post('/create', authorize('RH', 'ADMIN'), userController.createUser);

/**
 * @route   GET /api/users/roles
 * @desc    Récupérer tous les rôles
 * @access  Private (RH, Admin)
 */
router.get('/roles', authorize('RH', 'ADMIN'), userController.getRoles);

/**
 * @route   GET /api/users/positions
 * @desc    Récupérer toutes les positions
 * @access  Private (RH, Admin)
 */
router.get('/positions', authorize('RH', 'ADMIN'), userController.getPositions);

/**
 * @route   GET /api/users/managers
 * @desc    Récupérer tous les managers/directeurs
 * @access  Private (RH, Admin)
 */
router.get('/managers', authorize('RH', 'ADMIN'), userController.getManagers);

export default router;




