import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken, JWTPayload } from '../config/jwt.config';

// Extension de l'interface Request pour inclure l'utilisateur
declare global {
  namespace Express {
    interface Request {
      user?: JWTPayload;
    }
  }
}

/**
 * Middleware d'authentification JWT
 * Vérifie la présence et la validité du token JWT
 */
export const authenticate = (req: Request, res: Response, next: NextFunction) => {
  try {
    // Récupération du token depuis le header Authorization
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Token d\'authentification manquant',
      });
    }

    const token = authHeader.substring(7); // Enlever "Bearer "
    
    // Vérification du token
    const decoded = verifyAccessToken(token);
    
    if (!decoded) {
      return res.status(401).json({
        success: false,
        message: 'Token invalide ou expiré',
      });
    }

    // Ajout de l'utilisateur décodé dans la requête
    req.user = decoded;
    next();
  } catch (error) {
    console.error('Authentication error:', error);
    return res.status(401).json({
      success: false,
      message: 'Erreur d\'authentification',
    });
  }
};

/**
 * Middleware d'autorisation par rôle
 * Vérifie que l'utilisateur possède au moins un des rôles requis
 */
export const authorize = (...allowedRoles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Non authentifié',
      });
    }

    const userRoles = req.user.roles || [];
    const hasRole = allowedRoles.some(role => userRoles.includes(role));

    if (!hasRole) {
      return res.status(403).json({
        success: false,
        message: 'Accès refusé : permissions insuffisantes',
        requiredRoles: allowedRoles,
        userRoles: userRoles,
      });
    }

    next();
  };
};

/**
 * Middleware optionnel : extrait l'utilisateur du token s'il existe
 * Ne bloque pas si le token est absent ou invalide
 */
export const optionalAuth = (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      const decoded = verifyAccessToken(token);
      
      if (decoded) {
        req.user = decoded;
      }
    }
  } catch (error) {
    // Ne rien faire, continuer sans utilisateur
  }
  
  next();
};




