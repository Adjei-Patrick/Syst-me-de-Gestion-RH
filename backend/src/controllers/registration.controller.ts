import { Request, Response } from 'express';
import { asyncHandler } from '../middleware/error.middleware';
import registrationService from '../services/registration.service';

class RegistrationController {
  /**
   * Créer une demande d'inscription (PUBLIC - sans authentification)
   */
  createRegistration = asyncHandler(async (req: Request, res: Response) => {
    const data = req.body;

    // Ajouter les métadonnées de la requête
    const ipAddress = req.ip || req.connection.remoteAddress;
    const userAgent = req.get('User-Agent');

    const request = await registrationService.createRegistration({
      ...data,
      ipAddress,
      userAgent,
    });

    res.status(201).json({
      success: true,
      message: 'Votre demande d\'inscription a été envoyée avec succès. Vous recevrez un email de confirmation une fois votre demande traitée par le service RH.',
      data: request,
    });
  });

  /**
   * Récupérer toutes les demandes (RH/ADMIN uniquement)
   */
  getAllRegistrations = asyncHandler(async (req: Request, res: Response) => {
    const { statut } = req.query;

    const requests = await registrationService.getAllRegistrations({
      statut: statut as string,
    });

    res.json({
      success: true,
      data: requests,
    });
  });

  /**
   * Récupérer une demande par ID (RH/ADMIN uniquement)
   */
  getRegistrationById = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;

    const request = await registrationService.getRegistrationById(id);

    res.json({
      success: true,
      data: request,
    });
  });

  /**
   * Valider ou rejeter une demande (RH/ADMIN uniquement)
   */
  validateRegistration = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const validateurId = req.user!.id;
    const data = req.body;

    const request = await registrationService.validateRegistration(id, validateurId, data);

    res.json({
      success: true,
      message: data.statut === 'APPROUVEE' ? 'Demande approuvée et compte créé avec succès' : 'Demande rejetée',
      data: request,
    });
  });

  /**
   * Supprimer une demande (RH/ADMIN uniquement)
   */
  deleteRegistration = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;

    const result = await registrationService.deleteRegistration(id);

    res.json({
      success: true,
      message: result.message,
    });
  });

  /**
   * Récupérer les statistiques (RH/ADMIN uniquement)
   */
  getRegistrationStats = asyncHandler(async (req: Request, res: Response) => {
    const stats = await registrationService.getRegistrationStats();

    res.json({
      success: true,
      data: stats,
    });
  });
}

export default new RegistrationController();






