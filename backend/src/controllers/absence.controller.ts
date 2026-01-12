import { Request, Response } from 'express';
import { asyncHandler } from '../middleware/error.middleware';
import absenceService from '../services/absence.service';

export class AbsenceController {
  /**
   * Créer une demande d'absence
   */
  createRequest = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;

    const request = await absenceService.createAbsenceRequest(userId, {
      ...req.body,
      dateDebut: new Date(req.body.dateDebut),
      dateFin: new Date(req.body.dateFin),
    });

    res.status(201).json({
      success: true,
      message: 'Demande d\'absence créée avec succès',
      data: request,
    });
  });

  /**
   * Récupérer les demandes de l'utilisateur
   */
  getMyRequests = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;
    const { statut, annee } = req.query;

    const requests = await absenceService.getUserRequests(userId, {
      statut: statut as string,
      annee: annee ? parseInt(annee as string) : undefined,
    });

    res.json({
      success: true,
      data: requests,
    });
  });

  /**
   * Récupérer une demande spécifique
   */
  getRequest = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;

    const request = await absenceService.getUserRequests(req.user!.userId);
    const found = request.find(r => r.id === id);

    if (!found) {
      return res.status(404).json({
        success: false,
        message: 'Demande non trouvée',
      });
    }

    res.json({
      success: true,
      data: found,
    });
  });

  /**
   * Récupérer les demandes à valider
   */
  getPendingValidations = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;

    const validations = await absenceService.getPendingValidations(userId);

    res.json({
      success: true,
      data: validations,
    });
  });

  /**
   * Valider ou rejeter une demande
   */
  validateRequest = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const userId = req.user!.userId;
    const { statut, commentaires } = req.body;

    const result = await absenceService.validateRequest(
      id,
      userId,
      statut,
      commentaires
    );

    res.json({
      success: true,
      message: result.message,
    });
  });

  /**
   * Récupérer les types d'absence
   */
  getAbsenceTypes = asyncHandler(async (req: Request, res: Response) => {
    const types = await absenceService.getAbsenceTypes();

    res.json({
      success: true,
      data: types,
    });
  });

  /**
   * Récupérer les statistiques d'absence
   */
  getStats = asyncHandler(async (req: Request, res: Response) => {
    const { userId, departement, annee } = req.query;

    const stats = await absenceService.getAbsenceStats({
      userId: userId as string,
      departement: departement as string,
      annee: annee ? parseInt(annee as string) : undefined,
    });

    res.json({
      success: true,
      data: stats,
    });
  });
}

export default new AbsenceController();


