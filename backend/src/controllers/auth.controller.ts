import { Request, Response } from 'express';
import { asyncHandler } from '../middleware/error.middleware';
import authService from '../services/auth.service';

export class AuthController {
  /**
   * Inscription
   */
  register = asyncHandler(async (req: Request, res: Response) => {
    const user = await authService.register(req.body);

    res.status(201).json({
      success: true,
      message: 'Utilisateur créé avec succès',
      data: {
        id: user.id,
        matricule: user.matricule,
        email: user.email,
        nom: user.nom,
        prenoms: user.prenoms,
      },
    });
  });

  /**
   * Connexion
   */
  login = asyncHandler(async (req: Request, res: Response) => {
    const { email, username, password } = req.body;
    const identifier = email || username;

    const result = await authService.login(identifier, password);

    res.json({
      success: true,
      message: 'Connexion réussie',
      data: result,
    });
  });

  /**
   * Connexion LDAP (gérée par passport)
   */
  loginLDAP = asyncHandler(async (req: Request, res: Response) => {
    // Le user est déjà vérifié par passport
    const ldapUser = (req as any).user;

    const result = await authService.loginWithLDAP(ldapUser);

    res.json({
      success: true,
      message: 'Connexion LDAP réussie',
      data: result,
    });
  });

  /**
   * Récupérer le profil de l'utilisateur connecté
   */
  getProfile = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;

    const profile = await authService.getUserProfile(userId);

    res.json({
      success: true,
      data: profile,
    });
  });

  /**
   * Changer le mot de passe
   */
  changePassword = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;
    const { oldPassword, newPassword } = req.body;

    const result = await authService.changePassword(userId, oldPassword, newPassword);

    res.json({
      success: true,
      message: result.message,
    });
  });

  /**
   * Déconnexion
   */
  logout = asyncHandler(async (req: Request, res: Response) => {
    // Avec JWT, la déconnexion se fait côté client en supprimant le token
    // On pourrait implémenter une blacklist de tokens ici si nécessaire

    res.json({
      success: true,
      message: 'Déconnexion réussie',
    });
  });
}

export default new AuthController();





