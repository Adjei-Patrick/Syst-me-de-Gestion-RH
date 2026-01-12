import { Request, Response, NextFunction } from 'express';

export class AppError extends Error {
  statusCode: number;
  isOperational: boolean;

  constructor(message: string, statusCode: number = 500) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Middleware de gestion globale des erreurs
 */
export const errorHandler = (
  err: Error | AppError,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  let statusCode = 500;
  let message = 'Une erreur interne du serveur s\'est produite';
  let stack = undefined;

  // Erreur opérationnelle (erreur métier)
  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
  }
  // Erreur Prisma (base de données)
  else if (err.name === 'PrismaClientKnownRequestError') {
    statusCode = 400;
    message = 'Erreur de base de données';
    
    const prismaError = err as any;
    if (prismaError.code === 'P2002') {
      message = 'Cette valeur existe déjà dans la base de données';
    } else if (prismaError.code === 'P2025') {
      message = 'Enregistrement non trouvé';
      statusCode = 404;
    }
  }
  // Erreur de validation JWT
  else if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Token invalide';
  }
  else if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Token expiré';
  }
  // Erreur générique
  else {
    message = err.message || message;
  }

  // Afficher la stack trace en développement
  if (process.env.NODE_ENV === 'development') {
    stack = err.stack;
  }

  // Log de l'erreur
  console.error('❌ Error:', {
    statusCode,
    message,
    path: req.path,
    method: req.method,
    stack: err.stack,
  });

  res.status(statusCode).json({
    success: false,
    message,
    ...(stack && { stack }),
  });
};

/**
 * Middleware pour les routes non trouvées
 */
export const notFound = (req: Request, res: Response, next: NextFunction) => {
  const error = new AppError(`Route non trouvée : ${req.originalUrl}`, 404);
  next(error);
};

/**
 * Wrapper pour les fonctions asynchrones
 * Évite les try-catch répétitifs
 */
export const asyncHandler = (fn: Function) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};




