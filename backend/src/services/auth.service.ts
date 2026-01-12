import bcrypt from 'bcryptjs';
import { prisma } from '../config/database';
import { generateAccessToken, generateRefreshToken, JWTPayload } from '../config/jwt.config';
import { AppError } from '../middleware/error.middleware';

export class AuthService {
  /**
   * Inscription d'un nouvel utilisateur
   */
  async register(data: {
    matricule: string;
    email: string;
    password: string;
    nom: string;
    prenoms: string;
    genre?: string;
    dateNaissance?: Date;
  }) {
    // Vérifier si l'utilisateur existe déjà
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { email: data.email },
          { matricule: data.matricule },
        ],
      },
    });

    if (existingUser) {
      throw new AppError('Un utilisateur avec cet email ou matricule existe déjà', 409);
    }

    // Hasher le mot de passe
    const passwordHash = await bcrypt.hash(data.password, parseInt(process.env.BCRYPT_ROUNDS || '10'));

    // Créer l'utilisateur
    const user = await prisma.user.create({
      data: {
        matricule: data.matricule,
        email: data.email,
        passwordHash,
        nom: data.nom,
        prenoms: data.prenoms,
        genre: data.genre as any,
        dateNaissance: data.dateNaissance,
        premiereConnexion: true,
        statutCompte: 'ACTIF',
      },
      include: {
        roles: {
          include: {
            role: true,
          },
        },
      },
    });

    // Assigner le rôle EMPLOYE par défaut
    const employeRole = await prisma.role.findFirst({
      where: { nomRole: 'EMPLOYE' },
    });

    if (employeRole) {
      await prisma.userRole.create({
        data: {
          userId: user.id,
          roleId: employeRole.id,
          estActif: true,
        },
      });
    }

    return user;
  }

  /**
   * Connexion avec email/mot de passe
   */
  async login(email: string, password: string) {
    // Trouver l'utilisateur
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        roles: {
          where: { estActif: true },
          include: {
            role: true,
          },
        },
      },
    });

    if (!user) {
      throw new AppError('Email ou mot de passe incorrect', 401);
    }

    // Vérifier le statut du compte
    if (user.statutCompte !== 'ACTIF') {
      throw new AppError('Votre compte est inactif. Veuillez contacter le service RH.', 403);
    }

    // Vérifier le mot de passe
    if (!user.passwordHash) {
      throw new AppError('Veuillez utiliser l\'authentification Active Directory', 401);
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

    if (!isPasswordValid) {
      throw new AppError('Email ou mot de passe incorrect', 401);
    }

    // Mettre à jour la date de dernière connexion
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    // Générer les tokens
    const roles = user.roles.map(ur => ur.role.nomRole);
    const payload: JWTPayload = {
      userId: user.id,
      email: user.email,
      matricule: user.matricule,
      roles,
    };

    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    return {
      user: {
        id: user.id,
        matricule: user.matricule,
        email: user.email,
        nom: user.nom,
        prenoms: user.prenoms,
        photoProfile: user.photoProfile,
        premiereConnexion: user.premiereConnexion,
        roles,
      },
      accessToken,
      refreshToken,
    };
  }

  /**
   * Connexion via LDAP (Active Directory)
   */
  async loginWithLDAP(ldapUser: any) {
    // Chercher ou créer l'utilisateur
    let user = await prisma.user.findUnique({
      where: { email: ldapUser.mail },
      include: {
        roles: {
          where: { estActif: true },
          include: {
            role: true,
          },
        },
      },
    });

    // Si l'utilisateur n'existe pas, le créer
    if (!user) {
      const matricule = ldapUser.sAMAccountName || ldapUser.uid;
      
      user = await prisma.user.create({
        data: {
          matricule,
          email: ldapUser.mail,
          nom: ldapUser.sn || '',
          prenoms: ldapUser.givenName || '',
          statutCompte: 'ACTIF',
          premiereConnexion: true,
        },
        include: {
          roles: {
            include: {
              role: true,
            },
          },
        },
      });

      // Assigner le rôle EMPLOYE par défaut
      const employeRole = await prisma.role.findFirst({
        where: { nomRole: 'EMPLOYE' },
      });

      if (employeRole) {
        await prisma.userRole.create({
          data: {
            userId: user.id,
            roleId: employeRole.id,
            estActif: true,
          },
        });
      }
    }

    // Vérifier le statut du compte
    if (user.statutCompte !== 'ACTIF') {
      throw new AppError('Votre compte est inactif. Veuillez contacter le service RH.', 403);
    }

    // Mettre à jour la date de dernière connexion
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    // Générer les tokens
    const roles = user.roles.map(ur => ur.role.nomRole);
    const payload: JWTPayload = {
      userId: user.id,
      email: user.email,
      matricule: user.matricule,
      roles,
    };

    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    return {
      user: {
        id: user.id,
        matricule: user.matricule,
        email: user.email,
        nom: user.nom,
        prenoms: user.prenoms,
        photoProfile: user.photoProfile,
        premiereConnexion: user.premiereConnexion,
        roles,
      },
      accessToken,
      refreshToken,
    };
  }

  /**
   * Changer le mot de passe
   */
  async changePassword(userId: string, oldPassword: string, newPassword: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || !user.passwordHash) {
      throw new AppError('Utilisateur non trouvé', 404);
    }

    // Vérifier l'ancien mot de passe
    const isPasswordValid = await bcrypt.compare(oldPassword, user.passwordHash);

    if (!isPasswordValid) {
      throw new AppError('Ancien mot de passe incorrect', 401);
    }

    // Hasher le nouveau mot de passe
    const newPasswordHash = await bcrypt.hash(newPassword, parseInt(process.env.BCRYPT_ROUNDS || '10'));

    // Mettre à jour
    await prisma.user.update({
      where: { id: userId },
      data: {
        passwordHash: newPasswordHash,
        premiereConnexion: false,
      },
    });

    return { message: 'Mot de passe changé avec succès' };
  }

  /**
   * Récupérer le profil utilisateur complet
   */
  async getUserProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        profile: true,
        contactsUrgence: true,
        roles: {
          where: { estActif: true },
          include: {
            role: true,
          },
        },
        positions: {
          where: { estActuel: true },
          include: {
            position: true,
          },
        },
        hierarchieEmploye: {
          where: { estActuel: true },
          include: {
            superieurDirect: {
              select: {
                id: true,
                nom: true,
                prenoms: true,
                email: true,
                photoProfile: true,
              },
            },
            directeurDepartement: {
              select: {
                id: true,
                nom: true,
                prenoms: true,
                email: true,
                photoProfile: true,
              },
            },
          },
        },
        soldesConge: {
          where: {
            annee: new Date().getFullYear(),
          },
        },
      },
    });

    if (!user) {
      throw new AppError('Utilisateur non trouvé', 404);
    }

    return user;
  }
}

export default new AuthService();



