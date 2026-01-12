import api from '../lib/api';

export interface CreateRegistrationData {
  nom: string;
  prenoms: string;
  email: string;
  telephone?: string;
  dateNaissance?: string;
  genre?: 'HOMME' | 'FEMME' | 'AUTRE';
  posteOccupe?: string;
  departementSouhaite?: string;
  commentairesDemandeur?: string;
  cvUrl?: string;
  lettreMotivationUrl?: string;
  autresDocumentsUrl?: any;
}

export interface ValidateRegistrationData {
  statut: 'APPROUVEE' | 'REJETEE';
  commentairesRH?: string;
  matriculeAttribue?: string;
  roleAttribueId?: string;
  positionAttribueeId?: string;
  responsableServiceId?: string;
  superieurDirectId?: string;
  directeurDepartementId?: string;
  motDePasse?: string;
}

class RegistrationService {
  /**
   * Créer une demande d'inscription (PUBLIC)
   */
  async createRegistration(data: CreateRegistrationData) {
    const { data: response } = await api.post('/registration/register', data);
    return response.data;
  }

  /**
   * Récupérer toutes les demandes (RH/ADMIN)
   */
  async getAllRegistrations(filters?: { statut?: string }) {
    const { data } = await api.get('/registration/requests', { params: filters });
    return data.data;
  }

  /**
   * Récupérer une demande par ID (RH/ADMIN)
   */
  async getRegistrationById(id: string) {
    const { data } = await api.get(`/registration/requests/${id}`);
    return data.data;
  }

  /**
   * Valider ou rejeter une demande (RH/ADMIN)
   */
  async validateRegistration(id: string, data: ValidateRegistrationData) {
    const { data: response } = await api.post(`/registration/requests/${id}/validate`, data);
    return response.data;
  }

  /**
   * Supprimer une demande (RH/ADMIN)
   */
  async deleteRegistration(id: string) {
    const { data } = await api.delete(`/registration/requests/${id}`);
    return data;
  }

  /**
   * Récupérer les statistiques (RH/ADMIN)
   */
  async getRegistrationStats() {
    const { data } = await api.get('/registration/requests/stats');
    return data.data;
  }
}

export default new RegistrationService();






