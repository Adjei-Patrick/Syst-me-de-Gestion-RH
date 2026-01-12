import { prisma } from '../config/database';
import { AppError } from '../middleware/error.middleware';
import bcrypt from 'bcryptjs';
import notificationService from './notification.service';
import emailService from './email.service';

interface CreateRegistrationData {
  nom: string;
  prenoms: string;
  email: string;
  telephone?: string;
  dateNaissance?: Date;
  genre?: 'HOMME' | 'FEMME' | 'AUTRE';
  posteOccupe?: string;
  departementSouhaite?: string;
  commentairesDemandeur?: string;
  cvUrl?: string;
  lettreMotivationUrl?: string;
  autresDocumentsUrl?: any;
  ipAddress?: string;
  userAgent?: string;
}

interface ValidateRegistrationData {
  statut: 'APPROUVEE' | 'REJETEE';
  commentairesRH?: string;
  matriculeAttribue?: string;
  roleAttribueId?: string;
  positionAttribueeId?: string;
  responsableServiceId?: string;
  superieurDirectId?: string;
  directeurDepartementId?: string;
  motDePasse?: string; // Mot de passe temporaire
}

class RegistrationService {
  /**
   * Créer une nouvelle demande d'inscription
   */
  async createRegistration(data: CreateRegistrationData) {
    // Vérifier si l'email existe déjà
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (existingUser) {
      throw new AppError('Cet email est déjà utilisé. Veuillez contacter le service RH.', 400);
    }

    // Vérifier si une demande existe déjà pour cet email
    const existingRequest = await prisma.registrationRequest.findUnique({
      where: { email: data.email },
    });

    if (existingRequest && existingRequest.statut === 'EN_ATTENTE') {
      throw new AppError('Une demande d\'inscription est déjà en cours de traitement pour cet email.', 400);
    }

    // Créer la demande d'inscription
    const request = await prisma.registrationRequest.create({
      data: {
        nom: data.nom,
        prenoms: data.prenoms,
        email: data.email,
        telephone: data.telephone,
        dateNaissance: data.dateNaissance ? new Date(data.dateNaissance) : undefined,
        genre: data.genre,
        posteOccupe: data.posteOccupe,
        departementSouhaite: data.departementSouhaite,
        commentairesDemandeur: data.commentairesDemandeur,
        cvUrl: data.cvUrl,
        lettreMotivationUrl: data.lettreMotivationUrl,
        autresDocumentsUrl: data.autresDocumentsUrl,
        ipAddress: data.ipAddress,
        userAgent: data.userAgent,
        statut: 'EN_ATTENTE',
      },
    });

    // Notifier tous les RH
    const rhUsers = await prisma.userRole.findMany({
      where: {
        role: { nomRole: 'RH' },
        estActif: true,
      },
      include: { user: true },
    });

    for (const rhUser of rhUsers) {
      await prisma.notification.create({
        data: {
          userId: rhUser.userId,
          type: 'IN_APP',
          categorie: 'INSCRIPTION',
          titre: 'Nouvelle demande d\'inscription',
          message: `${data.prenoms} ${data.nom} a soumis une demande d'inscription. Email: ${data.email}`,
          estLu: false,
          metadata: { requestId: request.id },
        },
      });
    }

    return request;
  }

  /**
   * Récupérer toutes les demandes d'inscription
   */
  async getAllRegistrations(filters?: { statut?: string }) {
    const where: any = {};

    if (filters?.statut) {
      where.statut = filters.statut;
    }

    return prisma.registrationRequest.findMany({
      where,
      include: {
        validateur: {
          select: {
            nom: true,
            prenoms: true,
            email: true,
          },
        },
        userCree: {
          select: {
            matricule: true,
            email: true,
            statutCompte: true,
          },
        },
      },
      orderBy: { dateCreation: 'desc' },
    });
  }

  /**
   * Récupérer une demande par ID
   */
  async getRegistrationById(id: string) {
    const request = await prisma.registrationRequest.findUnique({
      where: { id },
      include: {
        validateur: {
          select: {
            nom: true,
            prenoms: true,
            email: true,
          },
        },
        userCree: {
          select: {
            id: true,
            matricule: true,
            nom: true,
            prenoms: true,
            email: true,
            statutCompte: true,
          },
        },
      },
    });

    if (!request) {
      throw new AppError('Demande d\'inscription non trouvée', 404);
    }

    return request;
  }

  /**
   * Valider ou rejeter une demande d'inscription
   */
  async validateRegistration(
    requestId: string,
    validateurId: string,
    data: ValidateRegistrationData
  ) {
    // Récupérer la demande
    const request = await prisma.registrationRequest.findUnique({
      where: { id: requestId },
    });

    if (!request) {
      throw new AppError('Demande d\'inscription non trouvée', 404);
    }

    if (request.statut !== 'EN_ATTENTE') {
      throw new AppError('Cette demande a déjà été traitée', 400);
    }

    // Si approuvée, créer le compte utilisateur
    let userId: string | undefined;

    if (data.statut === 'APPROUVEE') {
      if (!data.matriculeAttribue || !data.roleAttribueId || !data.motDePasse) {
        throw new AppError('Le matricule, le rôle et le mot de passe sont obligatoires pour approuver une demande', 400);
      }

      // Vérifier que le matricule n'existe pas déjà
      const existingUser = await prisma.user.findUnique({
        where: { matricule: data.matriculeAttribue },
      });

      if (existingUser) {
        throw new AppError('Ce matricule est déjà utilisé', 400);
      }

      // Hasher le mot de passe
      const passwordHash = await bcrypt.hash(data.motDePasse, 10);

      // Créer l'utilisateur
      const newUser = await prisma.user.create({
        data: {
          matricule: data.matriculeAttribue,
          email: request.email,
          passwordHash,
          nom: request.nom,
          prenoms: request.prenoms,
          genre: request.genre,
          dateNaissance: request.dateNaissance,
          statutCompte: 'ACTIF',
          premiereConnexion: true,
        },
      });

      userId = newUser.id;

      // Attribuer le rôle
      await prisma.userRole.create({
        data: {
          userId: newUser.id,
          roleId: data.roleAttribueId,
          estActif: true,
        },
      });

      // Attribuer la position si fournie
      if (data.positionAttribueeId) {
        await prisma.userPosition.create({
          data: {
            userId: newUser.id,
            positionId: data.positionAttribueeId,
            estActuel: true,
          },
        });
      }

      // Créer la hiérarchie
      await prisma.hierarchy.create({
        data: {
          employeId: newUser.id,
          responsableServiceId: data.responsableServiceId || null,
          superieurDirectId: data.superieurDirectId || null,
          directeurDepartementId: data.directeurDepartementId || null,
          dateDebut: new Date(),
          estActuel: true,
        },
      });

      // Créer le solde de congés par défaut
      const defaultDays = parseInt(process.env.DEFAULT_ANNUAL_LEAVE_DAYS || '21');
      await prisma.leaveBalance.create({
        data: {
          userId: newUser.id,
          annee: new Date().getFullYear(),
          typeConge: 'CONGE_ANNUEL',
          joursAcquis: defaultDays,
          joursPris: 0,
          joursRestants: defaultDays,
          joursEnAttente: 0,
        },
      });

      // Récupérer le rôle attribué pour l'email
      const role = await prisma.role.findUnique({
        where: { id: data.roleAttribueId },
      });

      // Envoyer un email de bienvenue
      try {
        await emailService.sendWelcomeEmail({
          nom: request.nom,
          prenoms: request.prenoms,
          email: request.email,
          matricule: data.matriculeAttribue,
          motDePasse: data.motDePasse,
          roleNom: role?.nomRole || 'Employé',
        });
        console.log(`✅ Email de bienvenue envoyé à ${request.email}`);
      } catch (error) {
        console.error(`⚠️  Erreur lors de l'envoi de l'email de bienvenue:`, error);
        // Ne pas bloquer la création du compte si l'email échoue
      }
    } else if (data.statut === 'REJETEE') {
      // Envoyer un email de rejet
      try {
        await emailService.sendRejectionEmail(
          request.email,
          request.nom,
          request.prenoms,
          data.commentairesRH
        );
        console.log(`✅ Email de rejet envoyé à ${request.email}`);
      } catch (error) {
        console.error(`⚠️  Erreur lors de l'envoi de l'email de rejet:`, error);
      }
    }

    // Mettre à jour la demande
    const updatedRequest = await prisma.registrationRequest.update({
      where: { id: requestId },
      data: {
        statut: data.statut,
        validateurId,
        commentairesRH: data.commentairesRH,
        dateValidation: new Date(),
        dateTraitement: new Date(),
        matriculeAttribue: data.matriculeAttribue,
        roleAttribueId: data.roleAttribueId,
        positionAttribueeId: data.positionAttribueeId,
        responsableServiceId: data.responsableServiceId,
        superieurDirectId: data.superieurDirectId,
        directeurDepartementId: data.directeurDepartementId,
        userId,
      },
    });

    // Notifier le demandeur
    // Note: On ne peut pas créer de notification pour un utilisateur qui n'existe pas encore
    // On devra envoyer un email à la place

    return updatedRequest;
  }

  /**
   * Supprimer une demande d'inscription
   */
  async deleteRegistration(requestId: string) {
    const request = await prisma.registrationRequest.findUnique({
      where: { id: requestId },
    });

    if (!request) {
      throw new AppError('Demande d\'inscription non trouvée', 404);
    }

    if (request.statut !== 'REJETEE') {
      throw new AppError('Seules les demandes rejetées peuvent être supprimées', 400);
    }

    await prisma.registrationRequest.delete({
      where: { id: requestId },
    });

    return { message: 'Demande supprimée avec succès' };
  }

  /**
   * Récupérer les statistiques des demandes d'inscription
   */
  async getRegistrationStats() {
    const total = await prisma.registrationRequest.count();
    const enAttente = await prisma.registrationRequest.count({
      where: { statut: 'EN_ATTENTE' },
    });
    const approuvees = await prisma.registrationRequest.count({
      where: { statut: 'APPROUVEE' },
    });
    const rejetees = await prisma.registrationRequest.count({
      where: { statut: 'REJETEE' },
    });

    return {
      total,
      enAttente,
      approuvees,
      rejetees,
    };
  }
}

export default new RegistrationService();

