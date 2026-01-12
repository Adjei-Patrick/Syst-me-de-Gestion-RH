import api from '../lib/api';

export interface AbsenceType {
  id: string;
  code: string;
  libelle: string;
  description?: string;
  necessiteJustificatif: boolean;
  deduitSalaire: boolean;
  nombreJoursMax?: number;
  couleurAffichage: string;
}

export interface CreateAbsenceRequest {
  typeAbsenceId: string;
  dateDebut: string;
  dateFin: string;
  heureDebut?: string;
  heureFin?: string;
  motif?: string;
  commentairesEmploye?: string;
  fichiersJoints?: string[];
}

export interface AbsenceRequest {
  id: string;
  numeroDemande: string;
  userId: string;
  typeAbsence: AbsenceType;
  dateDebut: string;
  dateFin: string;
  heureDebut?: string;
  heureFin?: string;
  dureeJours: number;
  motif?: string;
  commentairesEmploye?: string;
  fichiersJoints?: string[];
  statutGlobal: string;
  validations: Validation[];
  createdAt: string;
  updatedAt: string;
}

export interface Validation {
  id: string;
  niveauValidation: number;
  roleValidateur: string;
  statut: string;
  commentaires?: string;
  dateValidation?: string;
  validateur: {
    id: string;
    nom: string;
    prenoms: string;
    email: string;
  };
}

export interface ValidationAction {
  statut: 'APPROUVE' | 'REJETE' | 'MODIF_DEMANDEE';
  commentaires?: string;
}

class AbsenceService {
  /**
   * Récupérer les types d'absence
   */
  async getAbsenceTypes(): Promise<AbsenceType[]> {
    const { data } = await api.get('/absences/types');
    return data.data;
  }

  /**
   * Créer une demande d'absence
   */
  async createRequest(requestData: CreateAbsenceRequest): Promise<AbsenceRequest> {
    const { data } = await api.post('/absences', requestData);
    return data.data;
  }

  /**
   * Récupérer mes demandes
   */
  async getMyRequests(filters?: {
    statut?: string;
    annee?: number;
  }): Promise<AbsenceRequest[]> {
    const { data } = await api.get('/absences/my-requests', { params: filters });
    return data.data;
  }

  /**
   * Récupérer une demande spécifique
   */
  async getRequest(id: string): Promise<AbsenceRequest> {
    const { data } = await api.get(`/absences/${id}`);
    return data.data;
  }

  /**
   * Récupérer les demandes à valider
   */
  async getPendingValidations(): Promise<any[]> {
    const { data } = await api.get('/absences/validations/pending');
    return data.data;
  }

  /**
   * Valider une demande
   */
  async validateRequest(requestId: string, validation: ValidationAction): Promise<void> {
    await api.post(`/absences/${requestId}/validate`, validation);
  }

  /**
   * Récupérer les statistiques
   */
  async getStats(filters?: {
    userId?: string;
    departement?: string;
    annee?: number;
  }): Promise<any> {
    const { data } = await api.get('/absences/stats', { params: filters });
    return data.data;
  }
}

export default new AbsenceService();






