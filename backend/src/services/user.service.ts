import { prisma } from '../config/database';
import { AppError } from '../middleware/error.middleware';

export class UserService {
  /**
   * Compléter le profil utilisateur
   */
  async completeProfile(userId: string, data: any) {
    // Séparer les champs User des champs UserProfile et EmergencyContact
    const {
      // Champs User
      nom,
      prenoms,
      genre,
      dateNaissance,
      lieuNaissance,
      nationalite,
      adresseGeographique,
      situationMatrimoniale,
      nombreEnfants,
      nombreEnfantsLegal,
      
      // Champs EmergencyContact
      nomContactUrgence,
      prenomContactUrgence,
      lienContactUrgence,
      telContactUrgence,
      
      // Le reste = champs UserProfile
      ...profileData
    } = data;

    // 1️⃣ Mettre à jour le User si nécessaire
    const userUpdateData: any = {};
    if (nom) userUpdateData.nom = nom;
    if (prenoms) userUpdateData.prenoms = prenoms;
    if (genre) userUpdateData.genre = genre;
    if (dateNaissance) userUpdateData.dateNaissance = new Date(dateNaissance);
    if (lieuNaissance) userUpdateData.lieuNaissance = lieuNaissance;
    if (nationalite) userUpdateData.nationalite = nationalite;
    if (adresseGeographique) userUpdateData.adresseGeographique = adresseGeographique;
    if (situationMatrimoniale) userUpdateData.situationMatrimoniale = situationMatrimoniale;
    if (nombreEnfants !== undefined) userUpdateData.nombreEnfants = nombreEnfants;
    if (nombreEnfantsLegal !== undefined) userUpdateData.nombreEnfantsLegal = nombreEnfantsLegal;
    
    // Marquer que ce n'est plus la première connexion
    userUpdateData.premiereConnexion = false;

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: userUpdateData,
    });

    // 2️⃣ Créer ou mettre à jour le UserProfile
    const existingProfile = await prisma.userProfile.findUnique({
      where: { userId },
    });

    // Liste des champs autorisés pour UserProfile
    const allowedProfileFields = [
      'numeroCnps', 'diplomes', 'adresseMail', 'telPrincipal', 'telSecondaire', 'telOptionnel',
      'nomBanque', 'numeroCompteBancaire', 'pointureChaussure', 'tailleTeeShirt', 'taillePantalon',
      'naturePieceIdentite', 'numeroPieceIdentite', 'dateDelivrance', 'dateExpiration', 
      'paysDelivrance', 'pieceJointeIdentite', 'aNumeroCmu', 'raisonNumeroCmu', 'certificatResidence'
    ];

    // Nettoyer les données du profil : filtrer et convertir
    const cleanedProfileData: any = {};
    Object.keys(profileData).forEach(key => {
      // Ignorer les champs non autorisés
      if (!allowedProfileFields.includes(key)) {
        return;
      }
      
      const value = profileData[key];
      // Convertir les dates en objets Date
      if (['dateDelivrance', 'dateExpiration'].includes(key) && value) {
        cleanedProfileData[key] = new Date(value);
      } else {
        cleanedProfileData[key] = value === undefined ? null : value;
      }
    });

    let profile;
    if (existingProfile) {
      // Mettre à jour
      profile = await prisma.userProfile.update({
        where: { userId },
        data: {
          ...cleanedProfileData,
          dateCompletProfil: new Date(),
        },
      });
    } else {
      // Créer
      profile = await prisma.userProfile.create({
        data: {
          userId,
          ...cleanedProfileData,
          dateCompletProfil: new Date(),
        },
      });
    }

    // 3️⃣ Créer le contact d'urgence si fourni
    if (nomContactUrgence && prenomContactUrgence && lienContactUrgence && telContactUrgence) {
      // Vérifier si un contact existe déjà avec la priorité 1
      const existingContact = await prisma.emergencyContact.findFirst({
        where: { userId, ordrePriorite: 1 },
      });

      if (existingContact) {
        // Mettre à jour le contact existant
        await prisma.emergencyContact.update({
          where: { id: existingContact.id },
          data: {
            nom: nomContactUrgence,
            prenom: prenomContactUrgence,
            lienFiliation: lienContactUrgence,
            numeroTelephone: telContactUrgence,
            situationGeographique: 'Non spécifié', // Valeur par défaut
          },
        });
      } else {
        // Créer un nouveau contact
        await prisma.emergencyContact.create({
          data: {
            userId,
            nom: nomContactUrgence,
            prenom: prenomContactUrgence,
            lienFiliation: lienContactUrgence,
            numeroTelephone: telContactUrgence,
            situationGeographique: 'Non spécifié', // Valeur par défaut
            ordrePriorite: 1,
          },
        });
      }
    }

    // 4️⃣ Notifier les RH qu'un nouveau profil a été complété
    const rhUsers = await prisma.user.findMany({
      where: {
        roles: {
          some: {
            role: { nom: 'RH' },
            estActif: true,
          },
        },
        statutCompte: 'ACTIF',
      },
      select: { id: true },
    });

    // Créer une notification pour chaque RH
    for (const rh of rhUsers) {
      await prisma.notification.create({
        data: {
          userId: rh.id,
          type: 'INFO',
          categorie: 'PROFIL',
          titre: 'Nouveau profil complété',
          message: `${updatedUser.prenoms} ${updatedUser.nom} a complété son profil. Veuillez vérifier les informations.`,
          lienAction: `/hr/employees/${userId}`,
          estLu: false,
        },
      });
    }

    return {
      user: updatedUser,
      profile,
      message: 'Profil complété avec succès',
    };
  }

  /**
   * Ajouter un contact d'urgence
   */
  async addEmergencyContact(userId: string, data: {
    nom: string;
    prenom: string;
    lienFiliation: string;
    situationGeographique: string;
    quartier?: string;
    numeroTelephone: string;
    ordrePriorite: number;
  }) {
    // Vérifier qu'il n'y a pas déjà un contact avec cet ordre de priorité
    const existingContact = await prisma.emergencyContact.findFirst({
      where: {
        userId,
        ordrePriorite: data.ordrePriorite,
      },
    });

    if (existingContact) {
      throw new AppError(`Un contact avec la priorité ${data.ordrePriorite} existe déjà`, 400);
    }

    return prisma.emergencyContact.create({
      data: {
        userId,
        ...data,
      },
    });
  }

  /**
   * Mettre à jour un contact d'urgence
   */
  async updateEmergencyContact(contactId: string, userId: string, data: any) {
    // Vérifier que le contact appartient à l'utilisateur
    const contact = await prisma.emergencyContact.findFirst({
      where: {
        id: contactId,
        userId,
      },
    });

    if (!contact) {
      throw new AppError('Contact non trouvé', 404);
    }

    return prisma.emergencyContact.update({
      where: { id: contactId },
      data,
    });
  }

  /**
   * Supprimer un contact d'urgence
   */
  async deleteEmergencyContact(contactId: string, userId: string) {
    const contact = await prisma.emergencyContact.findFirst({
      where: {
        id: contactId,
        userId,
      },
    });

    if (!contact) {
      throw new AppError('Contact non trouvé', 404);
    }

    await prisma.emergencyContact.delete({
      where: { id: contactId },
    });

    return { message: 'Contact supprimé avec succès' };
  }

  /**
   * Mettre à jour le profil principal
   */
  async updateMainProfile(userId: string, data: {
    nom?: string;
    prenoms?: string;
    genre?: string;
    dateNaissance?: Date;
    nationalite?: string;
    adresseGeographique?: string;
    situationMatrimoniale?: string;
    nombreEnfants?: number;
    nombreEnfantsLegal?: number;
  }) {
    return prisma.user.update({
      where: { id: userId },
      data: {
        ...data,
        premiereConnexion: false,
      },
    });
  }

  /**
   * Télécharger une photo de profil
   */
  async updateProfilePhoto(userId: string, photoUrl: string) {
    return prisma.user.update({
      where: { id: userId },
      data: { photoProfile: photoUrl },
    });
  }

  /**
   * Récupérer le solde de congés
   */
  async getLeaveBalance(userId: string, annee?: number) {
    const year = annee || new Date().getFullYear();

    let balance = await prisma.leaveBalance.findFirst({
      where: {
        userId,
        annee: year,
      },
    });

    // Si le solde n'existe pas, le créer
    if (!balance) {
      const defaultDays = parseInt(process.env.DEFAULT_ANNUAL_LEAVE_DAYS || '21');
      
      balance = await prisma.leaveBalance.create({
        data: {
          userId,
          annee: year,
          typeConge: 'CONGE_ANNUEL',
          joursAcquis: defaultDays,
          joursPris: 0,
          joursRestants: defaultDays,
          joursEnAttente: 0,
        },
      });
    }

    return balance;
  }

  /**
   * Récupérer l'équipe d'un manager
   */
  async getTeam(managerId: string) {
    // Trouver tous les employés dont ce manager est le supérieur direct
    const team = await prisma.hierarchy.findMany({
      where: {
        superieurDirectId: managerId,
        estActuel: true,
      },
      include: {
        employe: {
          select: {
            id: true,
            matricule: true,
            nom: true,
            prenoms: true,
            email: true,
            photoProfile: true,
            positions: {
              where: { estActuel: true },
              include: {
                position: true,
              },
            },
          },
        },
      },
    });

    return team.map(h => h.employe);
  }

  /**
   * Récupérer tous les employés (pour RH/Admin)
   */
  async getAllEmployees(filters?: {
    departement?: string;
    service?: string;
    statut?: string;
  }) {
    const where: any = {};

    if (filters?.statut) {
      where.statutCompte = filters.statut;
    }

    const employees = await prisma.user.findMany({
      where,
      include: {
        positions: {
          where: { estActuel: true },
          include: {
            position: true,
          },
        },
        roles: {
          where: { estActif: true },
          include: {
            role: true,
          },
        },
      },
      orderBy: { nom: 'asc' },
    });

    // Filtrer par département/service si nécessaire
    if (filters?.departement || filters?.service) {
      return employees.filter(emp => {
        const currentPosition = emp.positions[0]?.position;
        if (!currentPosition) return false;

        if (filters.departement && currentPosition.departement !== filters.departement) {
          return false;
        }

        if (filters.service && currentPosition.service !== filters.service) {
          return false;
        }

        return true;
      });
    }

    return employees;
  }

  /**
   * Récupérer les statistiques RH
   */
  async getHRStats() {
    const totalEmployees = await prisma.user.count({
      where: { statutCompte: 'ACTIF' },
    });

    const byDepartment = await prisma.userPosition.groupBy({
      by: ['positionId'],
      where: { estActuel: true },
      _count: true,
    });

    const pendingValidations = await prisma.requestValidation.count({
      where: { statut: 'EN_ATTENTE' },
    });

    const pendingAbsences = await prisma.absenceRequest.count({
      where: {
        statutGlobal: {
          in: ['EN_ATTENTE', 'EN_COURS'],
        },
      },
    });

    return {
      totalEmployees,
      byDepartment,
      pendingValidations,
      pendingAbsences,
    };
  }

  /**
   * Récupérer les nouveaux employés (profils récemment complétés)
   */
  async getNewEmployees(limit = 50) {
    return prisma.user.findMany({
      where: {
        premiereConnexion: false,
        profile: {
          dateCompletProfil: {
            not: null,
          },
        },
      },
      include: {
        profile: true,
        contactsUrgence: {
          where: { ordrePriorite: 1 },
        },
        positions: {
          where: { estActuel: true },
          include: { position: true },
        },
        roles: {
          where: { estActif: true },
          include: { role: true },
        },
      },
      orderBy: {
        profile: {
          dateCompletProfil: 'desc', // Les plus récents d'abord
        },
      },
      take: limit,
    });
  }

  /**
   * Récupérer un employé avec tous ses détails (pour RH)
   */
  async getEmployeeDetails(employeeId: string) {
    const employee = await prisma.user.findUnique({
      where: { id: employeeId },
      include: {
        profile: true,
        contactsUrgence: {
          orderBy: { ordrePriorite: 'asc' },
        },
        positions: {
          where: { estActuel: true },
          include: { position: true },
        },
        roles: {
          where: { estActif: true },
          include: { role: true },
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

    if (!employee) {
      throw new AppError('Employé non trouvé', 404);
    }

    return employee;
  }

  /**
   * Créer un nouvel utilisateur (par RH/Admin)
   */
  async createUser(data: {
    matricule: string;
    email: string;
    password: string;
    nom: string;
    prenoms: string;
    roleId: string;
    positionId?: string;
    responsableServiceId?: string;
    superieurDirectId?: string;
    directeurDepartementId?: string;
  }) {
    const bcrypt = require('bcryptjs');

    // Vérifier si l'email ou le matricule existe déjà
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { email: data.email },
          { matricule: data.matricule },
        ],
      },
    });

    if (existingUser) {
      throw new AppError('Un utilisateur avec cet email ou matricule existe déjà', 400);
    }

    // Hasher le mot de passe
    const passwordHash = await bcrypt.hash(data.password, 10);

    // Créer l'utilisateur
    const user = await prisma.user.create({
      data: {
        matricule: data.matricule,
        email: data.email,
        passwordHash,
        nom: data.nom,
        prenoms: data.prenoms,
        premiereConnexion: true, // L'utilisateur devra compléter son profil
        statutCompte: 'ACTIF',
      },
    });

    // Assigner le rôle
    await prisma.userRole.create({
      data: {
        userId: user.id,
        roleId: data.roleId,
        estActif: true,
      },
    });

    // Assigner la position si fournie
    if (data.positionId) {
      await prisma.userPosition.create({
        data: {
          userId: user.id,
          positionId: data.positionId,
          dateDebut: new Date(),
          estActuel: true,
        },
      });
    }

    // Créer TOUJOURS une hiérarchie (même si tous les champs sont null)
    // Cela permet aux demandes d'absence d'aller directement aux RH si aucun validateur n'est configuré
    await prisma.hierarchy.create({
      data: {
        employeId: user.id,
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
        userId: user.id,
        annee: new Date().getFullYear(),
        typeConge: 'CONGE_ANNUEL',
        joursAcquis: defaultDays,
        joursPris: 0,
        joursRestants: defaultDays,
        joursEnAttente: 0,
      },
    });

    // Envoyer une notification à l'utilisateur
    await prisma.notification.create({
      data: {
        userId: user.id,
        type: 'IN_APP',
        categorie: 'COMPTE',
        titre: 'Bienvenue sur AGROCI RH',
        message: `Votre compte a été créé. Utilisez votre email (${data.email}) et le mot de passe fourni pour vous connecter. Vous devrez compléter votre profil à la première connexion.`,
        estLu: false,
      },
    });

    return user;
  }

  /**
   * Récupérer tous les rôles disponibles
   */
  async getRoles() {
    return prisma.role.findMany({
      orderBy: { nomRole: 'asc' },
    });
  }

  /**
   * Récupérer toutes les positions disponibles
   */
  async getPositions() {
    return prisma.position.findMany({
      orderBy: [{ departement: 'asc' }, { nomPoste: 'asc' }],
    });
  }

  /**
   * Récupérer tous les managers/directeurs (pour hiérarchie)
   */
  async getManagers() {
    return prisma.user.findMany({
      where: {
        roles: {
          some: {
            role: {
              nomRole: { in: ['MANAGER', 'DIRECTEUR', 'RH'] },
            },
            estActif: true,
          },
        },
        statutCompte: 'ACTIF',
      },
      select: {
        id: true,
        matricule: true,
        nom: true,
        prenoms: true,
        email: true,
        roles: {
          where: { estActif: true },
          include: { role: true },
        },
      },
      orderBy: [{ nom: 'asc' }, { prenoms: 'asc' }],
    });
  }
}

export default new UserService();




