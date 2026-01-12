import { Request, Response, NextFunction } from 'express';
import { z, ZodSchema } from 'zod';

/**
 * Middleware de validation avec Zod
 * Valide le body, query ou params de la requête
 */
export const validate = (schema: ZodSchema) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const validatedData = await schema.parseAsync({
        body: req.body,
        query: req.query,
        params: req.params,
      });

      // Remplacer les données par les données validées et transformées
      req.body = validatedData.body || req.body;
      req.query = validatedData.query || req.query;
      req.params = validatedData.params || req.params;

      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        const errors = error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message,
        }));

        return res.status(400).json({
          success: false,
          message: 'Erreur de validation des données',
          errors,
        });
      }

      next(error);
    }
  };
};

// ===================================================
// SCHEMAS DE VALIDATION
// ===================================================

// Schémas communs
export const uuidSchema = z.string().uuid('ID invalide');
export const emailSchema = z.string().email('Email invalide');
export const phoneSchema = z.string().regex(/^\+?[0-9\s\-\(\)]{8,}$/, 'Numéro de téléphone invalide');
export const dateSchema = z.string().datetime().or(z.date());

// Authentification
export const loginSchema = z.object({
  body: z.object({
    email: emailSchema.optional(),
    username: z.string().optional(),
    password: z.string().min(1, 'Mot de passe requis'),
  }).refine(data => data.email || data.username, {
    message: 'Email ou nom d\'utilisateur requis',
  }),
});

export const registerSchema = z.object({
  body: z.object({
    matricule: z.string().min(1, 'Matricule requis'),
    email: emailSchema,
    password: z.string().min(8, 'Le mot de passe doit contenir au moins 8 caractères'),
    nom: z.string().min(1, 'Nom requis'),
    prenoms: z.string().min(1, 'Prénom requis'),
    genre: z.enum(['HOMME', 'FEMME', 'AUTRE']).optional(),
    dateNaissance: dateSchema.optional(),
  }),
});

// Demande d'absence
export const createAbsenceRequestSchema = z.object({
  body: z.object({
    typeAbsenceId: uuidSchema,
    dateDebut: z.string().datetime(),
    dateFin: z.string().datetime(),
    heureDebut: z.string().regex(/^\d{2}:\d{2}$/, 'Format heure invalide (HH:mm)').optional(),
    heureFin: z.string().regex(/^\d{2}:\d{2}$/, 'Format heure invalide (HH:mm)').optional(),
    motif: z.string().optional(),
    commentairesEmploye: z.string().optional(),
    fichiersJoints: z.array(z.string().url()).optional(),
  }).refine(data => new Date(data.dateFin) >= new Date(data.dateDebut), {
    message: 'La date de fin doit être supérieure ou égale à la date de début',
    path: ['dateFin'],
  }),
});

export const validateRequestSchema = z.object({
  body: z.object({
    statut: z.enum(['APPROUVE', 'REJETE', 'MODIF_DEMANDEE']),
    commentaires: z.string().optional(),
  }),
  params: z.object({
    id: uuidSchema,
  }),
});

// Profil utilisateur
export const completeProfileSchema = z.object({
  body: z.object({
    // Informations personnelles
    nom: z.string().optional(),
    prenoms: z.string().optional(),
    genre: z.enum(['HOMME', 'FEMME', 'AUTRE']).optional(),
    dateNaissance: z.string().optional(),
    lieuNaissance: z.string().optional(),
    nationalite: z.string().optional(),
    adresseGeographique: z.string().optional(),
    situationMatrimoniale: z.enum(['CELIBATAIRE', 'MARIE', 'DIVORCE', 'VEUF']).optional(),
    nombreEnfants: z.number().int().optional(),
    nombreEnfantsLegal: z.number().int().optional(),
    
    // Pièce d'identité
    naturePieceIdentite: z.enum(['CNI', 'ATTESTATION', 'CARTE_RESIDENT', 'PASSEPORT']).optional(),
    numeroPieceIdentite: z.string().optional(),
    dateDelivrance: z.string().optional(),
    dateExpiration: z.string().optional(),
    paysDelivrance: z.string().optional(),
    
    // Coordonnées
    telPrincipal: z.string().optional(),
    telSecondaire: z.string().optional(),
    telOptionnel: z.string().optional(),
    adresseMail: z.string().email().optional(),
    
    // Tailles et CMU
    pointureChaussure: z.string().optional(),
    tailleTeeShirt: z.enum(['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL']).optional(),
    taillePantalon: z.string().optional(),
    aNumeroCmu: z.boolean().optional(),
    raisonNumeroCmu: z.string().nullable().optional(), // Changé: accepte NULL et chaîne libre
    
    // Contact d'urgence
    nomContactUrgence: z.string().optional(),
    prenomContactUrgence: z.string().optional(),
    lienContactUrgence: z.string().optional(),
    telContactUrgence: z.string().optional(),
    
    // Informations bancaires
    numeroCnps: z.string().optional(),
    diplomes: z.string().optional(),
    nomBanque: z.string().optional(),
    numeroCompteBancaire: z.string().optional(),
  }).passthrough(), // Permet d'accepter des champs supplémentaires
});

// Contact d'urgence
export const emergencyContactSchema = z.object({
  body: z.object({
    nom: z.string().min(1, 'Nom requis'),
    prenom: z.string().min(1, 'Prénom requis'),
    lienFiliation: z.enum(['PERE', 'MERE', 'CONJOINT', 'ENFANT', 'FRERE', 'SOEUR', 'AMI', 'AUTRE']),
    situationGeographique: z.string().min(1, 'Situation géographique requise'),
    quartier: z.string().optional(),
    numeroTelephone: phoneSchema,
    ordrePriorite: z.number().int().min(1).max(2),
  }),
});

// Évaluation
export const createEvaluationCampaignSchema = z.object({
  body: z.object({
    titre: z.string().min(1, 'Titre requis'),
    description: z.string().optional(),
    typePeriode: z.enum(['TRIMESTRIEL', 'SEMESTRIEL', 'ANNUEL']),
    annee: z.number().int().min(2020).max(2100),
    periode: z.string(),
    dateDebut: z.string().datetime(),
    dateFin: z.string().datetime(),
    cible: z.string().default('TOUS'),
    criteresCible: z.any().optional(),
  }),
});

export const submitAnswerSchema = z.object({
  body: z.object({
    questionId: uuidSchema,
    valeurReponse: z.string().min(1, 'Réponse requise'),
    score: z.number().optional(),
  }),
  params: z.object({
    evaluationId: uuidSchema,
  }),
});

// Pagination
export const paginationSchema = z.object({
  query: z.object({
    page: z.string().regex(/^\d+$/).transform(Number).default('1'),
    limit: z.string().regex(/^\d+$/).transform(Number).default('10'),
    sortBy: z.string().optional(),
    sortOrder: z.enum(['asc', 'desc']).optional(),
  }),
});




