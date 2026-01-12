import { Request, Response } from 'express';
import { asyncHandler } from '../middleware/error.middleware';
import userService from '../services/user.service';

export class UserController {
  /**
   * Compléter le profil
   */
  completeProfile = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;

    const profile = await userService.completeProfile(userId, req.body);

    res.json({
      success: true,
      message: 'Profil complété avec succès',
      data: profile,
    });
  });

  /**
   * Mettre à jour le profil principal
   */
  updateProfile = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;

    const user = await userService.updateMainProfile(userId, req.body);

    res.json({
      success: true,
      message: 'Profil mis à jour avec succès',
      data: user,
    });
  });

  /**
   * Télécharger une photo de profil
   */
  uploadPhoto = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;
    const file = req.file;

    if (!file) {
      return res.status(400).json({
        success: false,
        message: 'Aucun fichier fourni',
      });
    }

    const photoUrl = `/uploads/${file.filename}`;
    await userService.updateProfilePhoto(userId, photoUrl);

    res.json({
      success: true,
      message: 'Photo de profil mise à jour',
      data: { photoUrl },
    });
  });

  /**
   * Ajouter un contact d'urgence
   */
  addEmergencyContact = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;

    const contact = await userService.addEmergencyContact(userId, req.body);

    res.status(201).json({
      success: true,
      message: 'Contact d\'urgence ajouté',
      data: contact,
    });
  });

  /**
   * Mettre à jour un contact d'urgence
   */
  updateEmergencyContact = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;
    const { id } = req.params;

    const contact = await userService.updateEmergencyContact(id, userId, req.body);

    res.json({
      success: true,
      message: 'Contact d\'urgence mis à jour',
      data: contact,
    });
  });

  /**
   * Supprimer un contact d'urgence
   */
  deleteEmergencyContact = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;
    const { id } = req.params;

    await userService.deleteEmergencyContact(id, userId);

    res.json({
      success: true,
      message: 'Contact d\'urgence supprimé',
    });
  });

  /**
   * Récupérer le solde de congés
   */
  getLeaveBalance = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;
    const { annee } = req.query;

    const balance = await userService.getLeaveBalance(
      userId,
      annee ? parseInt(annee as string) : undefined
    );

    res.json({
      success: true,
      data: balance,
    });
  });

  /**
   * Récupérer l'équipe (pour managers)
   */
  getTeam = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;

    const team = await userService.getTeam(userId);

    res.json({
      success: true,
      data: team,
    });
  });

  /**
   * Récupérer tous les employés (pour RH/Admin)
   */
  getAllEmployees = asyncHandler(async (req: Request, res: Response) => {
    const { departement, service, statut } = req.query;

    const employees = await userService.getAllEmployees({
      departement: departement as string,
      service: service as string,
      statut: statut as string,
    });

    res.json({
      success: true,
      data: employees,
    });
  });

  /**
   * Récupérer les statistiques RH
   */
  getHRStats = asyncHandler(async (req: Request, res: Response) => {
    const stats = await userService.getHRStats();

    res.json({
      success: true,
      data: stats,
    });
  });

  /**
   * Récupérer les nouveaux employés (profils récemment complétés)
   */
  getNewEmployees = asyncHandler(async (req: Request, res: Response) => {
    const { limit } = req.query;
    
    const employees = await userService.getNewEmployees(
      limit ? parseInt(limit as string) : undefined
    );

    res.json({
      success: true,
      data: employees,
    });
  });

  /**
   * Récupérer les détails d'un employé (pour RH)
   */
  getEmployeeDetails = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;

    const employee = await userService.getEmployeeDetails(id);

    res.json({
      success: true,
      data: employee,
    });
  });

  /**
   * Créer un nouvel utilisateur (pour RH/Admin)
   */
  createUser = asyncHandler(async (req: Request, res: Response) => {
    const user = await userService.createUser(req.body);

    res.status(201).json({
      success: true,
      message: 'Utilisateur créé avec succès',
      data: user,
    });
  });

  /**
   * Récupérer tous les rôles
   */
  getRoles = asyncHandler(async (req: Request, res: Response) => {
    const roles = await userService.getRoles();

    res.json({
      success: true,
      data: roles,
    });
  });

  /**
   * Récupérer toutes les positions
   */
  getPositions = asyncHandler(async (req: Request, res: Response) => {
    const positions = await userService.getPositions();

    res.json({
      success: true,
      data: positions,
    });
  });

  /**
   * Récupérer tous les managers/directeurs
   */
  getManagers = asyncHandler(async (req: Request, res: Response) => {
    const managers = await userService.getManagers();

    res.json({
      success: true,
      data: managers,
    });
  });
}

export default new UserController();




