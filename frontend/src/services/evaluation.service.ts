import api from '../lib/api';

interface CreateCampaignData {
  titre: string;
  description?: string;
  type: 'TRIMESTRIELLE' | 'SEMESTRIELLE' | 'ANNUELLE';
  annee: number;
  trimestre?: number;
  dateDebut: string;
  dateFin: string;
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
  evaluePar: string;
  reponses: {
    questionId: string;
    reponseTexte?: string;
    reponseNote?: number;
  }[];
}

class EvaluationService {
  /**
   * Récupérer les campagnes actives
   */
  async getActiveCampaigns() {
    const { data } = await api.get('/evaluations/campaigns/active');
    return data.data;
  }

  /**
   * Récupérer une campagne par ID
   */
  async getCampaignById(id: string) {
    const { data } = await api.get(`/evaluations/campaigns/${id}`);
    return data.data;
  }

  /**
   * Récupérer mes évaluations
   */
  async getMyEvaluations() {
    const { data } = await api.get('/evaluations/my-evaluations');
    return data.data;
  }

  /**
   * Soumettre une évaluation
   */
  async submitEvaluation(evaluationData: SubmitEvaluationData) {
    const { data } = await api.post('/evaluations/submit', evaluationData);
    return data.data;
  }

  /**
   * Créer une campagne (RH/Admin seulement)
   */
  async createCampaign(campaignData: CreateCampaignData) {
    const { data } = await api.post('/evaluations/campaigns', campaignData);
    return data.data;
  }

  /**
   * Lancer une campagne (RH/Admin seulement)
   */
  async launchCampaign(id: string) {
    const { data } = await api.put(`/evaluations/campaigns/${id}/launch`);
    return data.data;
  }

  /**
   * Clôturer une campagne (RH/Admin seulement)
   */
  async closeCampaign(id: string) {
    const { data } = await api.put(`/evaluations/campaigns/${id}/close`);
    return data.data;
  }

  /**
   * Récupérer les statistiques d'une campagne (RH/Admin seulement)
   */
  async getCampaignStats(id: string) {
    const { data } = await api.get(`/evaluations/campaigns/${id}/stats`);
    return data.data;
  }
}

export default new EvaluationService();





