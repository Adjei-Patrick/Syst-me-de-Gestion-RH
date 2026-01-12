import { prisma } from '../config/database';
import { AppError } from '../middleware/error.middleware';
import notificationService from './notification.service';

export class AbsenceService {
  /**
   * Créer une nouvelle demande d'absence
   */
  async createAbsenceRequest(userId: string, data: {
    typeAbsenceId: string;
    dateDebut: Date;
    dateFin: Date;
    heureDebut?: string;
    heureFin?: string;
    motif?: string;
    commentairesEmploye?: string;
    fichiersJoints?: string[];
  }) {
    // Vérifier que le type d'absence existe
    const absenceType = await prisma.absenceType.findUnique({
      where: { id: data.typeAbsenceId },
    });

    if (!absenceType) {
      throw new AppError('Type d\'absence non trouvé', 404);
    }

    // Calculer la durée en jours
    const dureeJours = this.calculateDuration(data.dateDebut, data.dateFin);

    // Vérifier le solde de congés si nécessaire
    if (absenceType.code === 'CONGE_ANNUEL') {
      await this.checkLeaveBalance(userId, dureeJours);
    }

    // Vérifier les chevauchements
    await this.checkOverlap(userId, data.dateDebut, data.dateFin);

    // Générer le numéro de demande
    const numeroDemande = await this.generateRequestNumber();

    // Récupérer la hiérarchie de l'utilisateur
    const hierarchy = await prisma.hierarchy.findFirst({
      where: {
        employeId: userId,
        estActuel: true,
      },
    });

    if (!hierarchy) {
      throw new AppError('Hiérarchie non configurée pour cet utilisateur. Contactez le service RH.', 400);
    }

    // Créer la demande
    const request = await prisma.absenceRequest.create({
      data: {
        numeroDemande,
        userId,
        typeAbsenceId: data.typeAbsenceId,
        dateDebut: data.dateDebut,
        dateFin: data.dateFin,
        heureDebut: data.heureDebut,
        heureFin: data.heureFin,
        dureeJours,
        motif: data.motif,
        commentairesEmploye: data.commentairesEmploye,
        fichiersJoints: data.fichiersJoints || [],
        statutGlobal: 'EN_ATTENTE',
      },
      include: {
        typeAbsence: true,
        user: {
          select: {
            id: true,
            nom: true,
            prenoms: true,
            email: true,
          },
        },
      },
    });

    // Créer les 3 niveaux de validation
    await this.createValidationLevels(request.id, hierarchy);

    // Mettre à jour le solde de congés (jours en attente)
    if (absenceType.code === 'CONGE_ANNUEL') {
      await this.updateLeaveBalance(userId, dureeJours, 'pending');
    }

    // Créer l'historique
    await prisma.requestHistory.create({
      data: {
        demandeId: request.id,
        userId,
        action: 'CREATION',
        nouveauStatut: 'EN_ATTENTE',
      },
    });

    // Envoyer notification au supérieur hiérarchique
    await notificationService.notifyAbsenceRequest(request.id, hierarchy.superieurDirectId);

    // Envoyer notification au directeur de département
    if (hierarchy.directeurDepartementId) {
      await notificationService.notifyAbsenceRequest(request.id, hierarchy.directeurDepartementId);
    }

    // Envoyer notification aux RH (pour information)
    const rhUsers = await prisma.user.findMany({
      where: {
        roles: {
          some: {
            role: { nomRole: 'RH' },
            estActif: true,
          },
        },
        statutCompte: 'ACTIF',
      },
      select: { id: true },
    });

    for (const rh of rhUsers) {
      await prisma.notification.create({
        data: {
          userId: rh.id,
          type: 'INFO',
          categorie: 'ABSENCE',
          titre: 'Nouvelle demande d\'absence',
          message: `${request.user.prenoms} ${request.user.nom} a soumis une demande ${absenceType.libelle} du ${data.dateDebut.toLocaleDateString()} au ${data.dateFin.toLocaleDateString()}`,
          estLu: false,
          metadata: { requestId: request.id },
        },
      });
    }

    return request;
  }

  /**
   * Valider ou rejeter une demande
   */
  async validateRequest(
    requestId: string,
    validatorId: string,
    statut: 'APPROUVE' | 'REJETE' | 'MODIF_DEMANDEE',
    commentaires?: string
  ) {
    // Récupérer la demande
    const request = await prisma.absenceRequest.findUnique({
      where: { id: requestId },
      include: {
        validations: {
          orderBy: { niveauValidation: 'asc' },
        },
        typeAbsence: true,
        user: true,
      },
    });

    if (!request) {
      throw new AppError('Demande non trouvée', 404);
    }

    // Trouver la validation en cours pour ce validateur
    const validation = request.validations.find(
      v => v.validateurId === validatorId && v.statut === 'EN_ATTENTE'
    );

    if (!validation) {
      throw new AppError('Vous n\'êtes pas autorisé à valider cette demande ou elle a déjà été validée', 403);
    }

    // Mettre à jour la validation
    await prisma.requestValidation.update({
      where: { id: validation.id },
      data: {
        statut,
        commentaires,
        dateValidation: new Date(),
      },
    });

    // Mettre à jour le statut global de la demande
    let nouveauStatutGlobal = request.statutGlobal;

    if (statut === 'REJETE') {
      // Si rejeté, toute la demande est rejetée
      nouveauStatutGlobal = 'REJETEE';

      // Libérer le solde de congés
      if (request.typeAbsence.code === 'CONGE_ANNUEL') {
        await this.updateLeaveBalance(request.userId, request.dureeJours, 'release');
      }

      // Notifier l'employé
      await notificationService.notifyAbsenceRejected(
        requestId,
        request.userId,
        validatorId,
        commentaires || ''
      );
    } else if (statut === 'APPROUVE') {
      // Vérifier si c'est la dernière validation
      const isLastValidation = validation.niveauValidation === 3;

      if (isLastValidation) {
        // Toutes les validations sont passées
        nouveauStatutGlobal = 'APPROUVEE';

        // Déduire du solde de congés
        if (request.typeAbsence.code === 'CONGE_ANNUEL') {
          await this.updateLeaveBalance(request.userId, request.dureeJours, 'approve');
        }

        // Notifier l'employé
        await notificationService.notifyAbsenceApproved(requestId, request.userId);

        // Notifier le manager (pour information)
        const managerValidation = request.validations.find(v => v.niveauValidation === 1);
        if (managerValidation) {
          await prisma.notification.create({
            data: {
              userId: managerValidation.validateurId,
              type: 'INFO',
              categorie: 'ABSENCE',
              titre: 'Demande approuvée par RH',
              message: `La demande de ${request.user.prenoms} ${request.user.nom} a été approuvée par les RH.`,
              estLu: false,
              metadata: { requestId },
            },
          });
        }
      } else {
        // Passer au niveau suivant
        nouveauStatutGlobal = 'EN_COURS';

        // Notifier le validateur suivant
        const nextValidation = request.validations.find(
          v => v.niveauValidation === validation.niveauValidation + 1
        );

        if (nextValidation) {
          await notificationService.notifyAbsenceRequest(requestId, nextValidation.validateurId);
        }

        // Notifier l'employé de l'approbation du niveau
        await notificationService.notifyAbsenceProgressUpdate(
          requestId,
          request.userId,
          validation.niveauValidation
        );
      }
    }

    // Mettre à jour la demande
    await prisma.absenceRequest.update({
      where: { id: requestId },
      data: { statutGlobal: nouveauStatutGlobal },
    });

    // Créer l'historique
    await prisma.requestHistory.create({
      data: {
        demandeId: requestId,
        userId: validatorId,
        action: statut === 'APPROUVE' ? 'APPROBATION' : 'REJET',
        ancienStatut: request.statutGlobal,
        nouveauStatut: nouveauStatutGlobal,
        commentaires,
      },
    });

    return { message: 'Validation enregistrée avec succès' };
  }

  /**
   * Récupérer les demandes d'un utilisateur
   */
  async getUserRequests(userId: string, filters?: {
    statut?: string;
    annee?: number;
  }) {
    const where: any = { userId };

    if (filters?.statut) {
      where.statutGlobal = filters.statut;
    }

    if (filters?.annee) {
      where.dateDebut = {
        gte: new Date(`${filters.annee}-01-01`),
        lte: new Date(`${filters.annee}-12-31`),
      };
    }

    return prisma.absenceRequest.findMany({
      where,
      include: {
        typeAbsence: true,
        validations: {
          include: {
            validateur: {
              select: {
                id: true,
                nom: true,
                prenoms: true,
                email: true,
              },
            },
          },
          orderBy: { niveauValidation: 'asc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Récupérer les demandes à valider pour un validateur
   */
  async getPendingValidations(validatorId: string) {
    const validations = await prisma.requestValidation.findMany({
      where: {
        validateurId: validatorId,
        statut: 'EN_ATTENTE',
      },
      include: {
        demande: {
          include: {
            typeAbsence: true,
            user: {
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
      },
      orderBy: { createdAt: 'asc' },
    });

    return validations;
  }

  /**
   * Calculer la durée en jours ouvrables
   */
  private calculateDuration(startDate: Date, endDate: Date): number {
    const start = new Date(startDate);
    const end = new Date(endDate);
    let count = 0;

    while (start <= end) {
      const dayOfWeek = start.getDay();
      // Exclure samedi (6) et dimanche (0)
      if (dayOfWeek !== 0 && dayOfWeek !== 6) {
        count++;
      }
      start.setDate(start.getDate() + 1);
    }

    return count;
  }

  /**
   * Vérifier le solde de congés
   */
  private async checkLeaveBalance(userId: string, dureeJours: number) {
    const currentYear = new Date().getFullYear();

    const balance = await prisma.leaveBalance.findFirst({
      where: {
        userId,
        annee: currentYear,
        typeConge: 'CONGE_ANNUEL',
      },
    });

    if (!balance || balance.joursRestants < dureeJours) {
      throw new AppError('Solde de congés insuffisant', 400);
    }
  }

  /**
   * Vérifier les chevauchements de dates
   */
  private async checkOverlap(userId: string, dateDebut: Date, dateFin: Date) {
    const overlap = await prisma.absenceRequest.findFirst({
      where: {
        userId,
        statutGlobal: {
          in: ['EN_ATTENTE', 'EN_COURS', 'APPROUVEE'],
        },
        OR: [
          {
            dateDebut: { lte: dateFin },
            dateFin: { gte: dateDebut },
          },
        ],
      },
    });

    if (overlap) {
      throw new AppError('Une demande existe déjà pour cette période', 400);
    }
  }

  /**
   * Générer un numéro de demande unique
   */
  private async generateRequestNumber(): Promise<string> {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    // Compter les demandes du jour
    const count = await prisma.absenceRequest.count({
      where: {
        numeroDemande: {
          startsWith: `ABS-${year}${month}${day}`,
        },
      },
    });

    const sequence = String(count + 1).padStart(4, '0');
    return `ABS-${year}${month}${day}-${sequence}`;
  }

  /**
   * Créer les 3 niveaux de validation
   */
  private async createValidationLevels(requestId: string, hierarchy: any) {
    const validations: any[] = [];
    let ordreValidation = 1;

    // Niveau 1 : Responsable de service (si existe) ou Supérieur direct
    const level1ValidatorId = hierarchy.responsableServiceId || hierarchy.superieurDirectId;
    
    if (level1ValidatorId) {
      const level1Role = hierarchy.responsableServiceId ? 'RESPONSABLE_SERVICE' : 'SUPERIEUR_HIERARCHIQUE';
      validations.push({
        demandeId: requestId,
        validateurId: level1ValidatorId,
        niveauValidation: ordreValidation,
        roleValidateur: level1Role,
        statut: 'EN_ATTENTE',
        ordreValidation: ordreValidation,
      });
      ordreValidation++;
    }

    // Niveau 2 : Directeur de département (si existe)
    if (hierarchy.directeurDepartementId) {
      validations.push({
        demandeId: requestId,
        validateurId: hierarchy.directeurDepartementId,
        niveauValidation: ordreValidation,
        roleValidateur: 'DIRECTEUR_DEPARTEMENT',
        statut: 'EN_ATTENTE',
        ordreValidation: ordreValidation,
      });
      ordreValidation++;
    }

    // Niveau final : RH (OBLIGATOIRE - validation finale)
    const rhUser = await prisma.userRole.findFirst({
      where: {
        role: { nomRole: 'RH' },
        estActif: true,
      },
      include: { user: true },
    });

    if (rhUser) {
      validations.push({
        demandeId: requestId,
        validateurId: rhUser.userId,
        niveauValidation: ordreValidation,
        roleValidateur: 'RH',
        statut: 'EN_ATTENTE',
        ordreValidation: ordreValidation,
      });
    } else {
      throw new AppError('Aucun utilisateur RH actif trouvé pour valider la demande', 500);
    }

    // Si aucune validation hiérarchique n'a été ajoutée, la demande va directement aux RH
    if (validations.length === 0) {
      throw new AppError('Aucun validateur configuré. Contactez le service RH.', 400);
    }

    await prisma.requestValidation.createMany({
      data: validations,
    });
  }

  /**
   * Mettre à jour le solde de congés
   */
  private async updateLeaveBalance(
    userId: string,
    dureeJours: number,
    action: 'pending' | 'approve' | 'release'
  ) {
    const currentYear = new Date().getFullYear();

    const balance = await prisma.leaveBalance.findFirst({
      where: {
        userId,
        annee: currentYear,
        typeConge: 'CONGE_ANNUEL',
      },
    });

    if (!balance) {
      throw new AppError('Solde de congés non trouvé', 404);
    }

    if (action === 'pending') {
      // Mettre en attente
      await prisma.leaveBalance.update({
        where: { id: balance.id },
        data: {
          joursEnAttente: balance.joursEnAttente + dureeJours,
          joursRestants: balance.joursRestants - dureeJours,
        },
      });
    } else if (action === 'approve') {
      // Approuver (déduire définitivement)
      await prisma.leaveBalance.update({
        where: { id: balance.id },
        data: {
          joursEnAttente: balance.joursEnAttente - dureeJours,
          joursPris: balance.joursPris + dureeJours,
        },
      });
    } else if (action === 'release') {
      // Libérer (remettre les jours)
      await prisma.leaveBalance.update({
        where: { id: balance.id },
        data: {
          joursEnAttente: balance.joursEnAttente - dureeJours,
          joursRestants: balance.joursRestants + dureeJours,
        },
      });
    }
  }

  /**
   * Récupérer tous les types d'absence
   */
  async getAbsenceTypes() {
    return prisma.absenceType.findMany({
      where: { estActif: true },
      orderBy: { libelle: 'asc' },
    });
  }

  /**
   * Récupérer les statistiques d'absence
   */
  async getAbsenceStats(filters?: {
    userId?: string;
    departement?: string;
    annee?: number;
  }) {
    const annee = filters?.annee || new Date().getFullYear();
    const where: any = {
      dateDebut: {
        gte: new Date(`${annee}-01-01`),
        lte: new Date(`${annee}-12-31`),
      },
    };

    if (filters?.userId) {
      where.userId = filters.userId;
    }

    // Statistiques par statut
    const byStatus = await prisma.absenceRequest.groupBy({
      by: ['statutGlobal'],
      where,
      _count: true,
    });

    // Statistiques par type
    const byType = await prisma.absenceRequest.groupBy({
      by: ['typeAbsenceId'],
      where,
      _count: true,
      _sum: {
        dureeJours: true,
      },
    });

    // Total de jours d'absence
    const totalJours = await prisma.absenceRequest.aggregate({
      where: {
        ...where,
        statutGlobal: 'APPROUVEE',
      },
      _sum: {
        dureeJours: true,
      },
    });

    return {
      byStatus,
      byType,
      totalJours: totalJours._sum.dureeJours || 0,
    };
  }
}

export default new AbsenceService();


