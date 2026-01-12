import { PrismaClient } from '@prisma/client';
import { AppError } from '../middleware/error.middleware';

const prisma = new PrismaClient();

interface CreateCampaignData {
  titre: string;
  description?: string;
  type: 'TRIMESTRIELLE' | 'SEMESTRIELLE' | 'ANNUELLE';
  annee: number;
  trimestre?: number;
  dateDebut: Date;
  dateFin: Date;
  questions: {
    texte: string;
    type: 'TEXTE_LIBRE' | 'NOTE' | 'CHOIX_MULTIPLE' | 'ECHELLE';
    options?: string[];
    noteMax?: number;
    obligatoire: boolean;
    ordre: number;
  }[];
}

interface SubmitEvaluationData {
  campagneId: string;
  employeEvalueId: string;
  evaluateurId: string;
  questionnaireId: string;
  reponses: {
    questionId: string;
    reponseTexte?: string;
    reponseNote?: number;
  }[];
}

class EvaluationService {
  /**
   * Créer une campagne d'évaluation
   */
  async createCampaign(data: CreateCampaignData, createdBy: string) {
    // Vérifier s'il existe déjà une campagne pour cette période
    const existing = await prisma.evaluationCampaign.findFirst({
      where: {
        annee: data.annee,
        type: data.type,
        trimestre: data.trimestre,
      },
    });

    if (existing) {
      throw new AppError('Une campagne existe déjà pour cette période', 400);
    }

    // Créer la campagne avec les questions
    const campaign = await prisma.evaluationCampaign.create({
      data: {
        titre: data.titre,
        description: data.description,
        type: data.type,
        annee: data.annee,
        trimestre: data.trimestre,
        dateDebut: data.dateDebut,
        dateFin: data.dateFin,
        statut: 'BROUILLON',
        creePar: createdBy,
        questions: {
          create: data.questions.map((q) => ({
            texte: q.texte,
            type: q.type,
            options: q.options,
            noteMax: q.noteMax,
            obligatoire: q.obligatoire,
            ordre: q.ordre,
          })),
        },
      },
      include: {
        questions: {
          orderBy: { ordre: 'asc' },
        },
      },
    });

    return campaign;
  }

  /**
   * Lancer une campagne (passer de BROUILLON à EN_COURS)
   */
  async launchCampaign(campaignId: string) {
    const campaign = await prisma.evaluationCampaign.findUnique({
      where: { id: campaignId },
      include: { questions: true },
    });

    if (!campaign) {
      throw new AppError('Campagne non trouvée', 404);
    }

    if (campaign.statut !== 'BROUILLON') {
      throw new AppError('Seules les campagnes en brouillon peuvent être lancées', 400);
    }

    if (campaign.questions.length === 0) {
      throw new AppError('La campagne doit contenir au moins une question', 400);
    }

    const updatedCampaign = await prisma.evaluationCampaign.update({
      where: { id: campaignId },
      data: {
        statut: 'EN_COURS',
        dateLancement: new Date(),
      },
      include: {
        questions: {
          orderBy: { ordre: 'asc' },
        },
      },
    });

    // TODO: Envoyer des notifications à tous les employés

    return updatedCampaign;
  }

  /**
   * Récupérer les campagnes actives
   */
  async getActiveCampaigns() {
    const now = new Date();

    const campaigns = await prisma.evaluationCampaign.findMany({
      where: {
        statut: 'EN_COURS',
        dateDebut: { lte: now },
        dateFin: { gte: now },
      },
      include: {
        questionnaires: true,
        _count: {
          select: {
            evaluations: true,
          },
        },
      },
      orderBy: { dateDebut: 'desc' },
    });

    return campaigns;
  }

  /**
   * Récupérer une campagne par ID
   */
  async getCampaignById(campaignId: string, userId: string) {
    const campaign = await prisma.evaluationCampaign.findUnique({
      where: { id: campaignId },
      include: {
        questionnaires: true,
        evaluations: {
          where: { employeEvalueId: userId },
          include: {
            reponses: true,
          },
        },
      },
    });

    if (!campaign) {
      throw new AppError('Campagne non trouvée', 404);
    }

    return campaign;
  }

  /**
   * Soumettre une évaluation
   */
  async submitEvaluation(data: SubmitEvaluationData, userId: string) {
    const campaign = await prisma.evaluationCampaign.findUnique({
      where: { id: data.campagneId },
      include: { questions: true },
    });

    if (!campaign) {
      throw new AppError('Campagne non trouvée', 404);
    }

    if (campaign.statut !== 'EN_COURS') {
      throw new AppError('Cette campagne n\'est pas active', 400);
    }

    const now = new Date();
    if (now < campaign.dateDebut || now > campaign.dateFin) {
      throw new AppError('Cette campagne n\'est pas dans la période active', 400);
    }

    // Vérifier si l'utilisateur a déjà soumis une évaluation pour cette campagne
    const existing = await prisma.evaluation.findFirst({
      where: {
        campagneId: data.campagneId,
        employeEvalueId: data.employeEvalueId,
        evaluateurId: data.evaluateurId,
      },
    });

    if (existing) {
      throw new AppError('Vous avez déjà soumis une évaluation pour cette campagne', 400);
    }

    // TODO: Vérifier les questions obligatoires
    // Note: La structure questions/questionnaires doit être revue
    // Pour l'instant, on permet la soumission sans cette vérification

    // Créer l'évaluation avec les réponses
    const evaluation = await prisma.evaluation.create({
      data: {
        campagneId: data.campagneId,
        employeEvalueId: data.employeEvalueId,
        evaluateurId: data.evaluateurId,
        questionnaireId: data.questionnaireId,
        statut: 'EN_COURS',
        reponses: {
          create: data.reponses.map((r) => ({
            questionId: r.questionId,
            reponseTexte: r.reponseTexte,
            reponseNote: r.reponseNote,
          })),
        },
      },
      include: {
        reponses: {
          include: {
            question: true,
          },
        },
      },
    });

    return evaluation;
  }

  /**
   * Récupérer les évaluations d'un employé
   */
  async getEmployeeEvaluations(userId: string) {
    const evaluations = await prisma.evaluation.findMany({
      where: { employeEvalueId: userId },
      include: {
        campagne: true,
        reponses: {
          include: {
            question: true,
          },
        },
      },
      orderBy: { dateSoumission: 'desc' },
    });

    return evaluations;
  }

  /**
   * Récupérer les statistiques d'une campagne
   */
  async getCampaignStats(campaignId: string) {
    const campaign = await prisma.evaluationCampaign.findUnique({
      where: { id: campaignId },
      include: {
        evaluations: {
          include: {
            reponses: true,
          },
        },
        questions: true,
      },
    });

    if (!campaign) {
      throw new AppError('Campagne non trouvée', 404);
    }

    const totalEmployees = await prisma.user.count({
      where: {
        roles: {
          some: {
            role: { nomRole: { in: ['EMPLOYE', 'MANAGER', 'DIRECTEUR'] } },
            estActif: true,
          },
        },
        statutCompte: 'ACTIF',
      },
    });

    const stats = {
      totalEvaluations: campaign.evaluations.length,
      totalEmployees,
      tauxParticipation: (campaign.evaluations.length / totalEmployees) * 100,
      moyennesParQuestion: campaign.questions
        .filter((q) => q.type === 'NOTE' || q.type === 'ECHELLE')
        .map((question) => {
          const reponses = campaign.evaluations.flatMap((e) =>
            e.reponses.filter((r) => r.questionId === question.id)
          );

          const notes = reponses
            .map((r) => r.reponseNote)
            .filter((n): n is number => n !== null);

          const moyenne = notes.length > 0
            ? notes.reduce((sum, n) => sum + n, 0) / notes.length
            : 0;

          return {
            questionId: question.id,
            questionTexte: question.texte,
            moyenne,
            nombreReponses: notes.length,
          };
        }),
    };

    return stats;
  }

  /**
   * Clôturer une campagne
   */
  async closeCampaign(campaignId: string) {
    const campaign = await prisma.evaluationCampaign.update({
      where: { id: campaignId },
      data: {
        statut: 'CLOTUREE',
      },
      include: {
        _count: {
          select: {
            evaluations: true,
          },
        },
      },
    });

    return campaign;
  }
}

export default new EvaluationService();





