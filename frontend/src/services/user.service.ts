import api, { uploadFile } from '../lib/api';

export interface CompleteProfileData {
  numeroCnps?: string;
  diplomes?: string;
  telPrincipal: string;
  telSecondaire?: string;
  telOptionnel?: string;
  nomBanque?: string;
  numeroCompteBancaire?: string;
  pointureChaussure?: string;
  tailleTeeShirt?: string;
  taillePantalon?: string;
  naturePieceIdentite?: string;
  numeroPieceIdentite?: string;
  dateDelivrance?: string;
  dateExpiration?: string;
  paysDelivrance?: string;
  aNumeroCmu?: boolean;
  raisonNumeroCmu?: string;
}

export interface EmergencyContact {
  id?: string;
  nom: string;
  prenom: string;
  lienFiliation: string;
  situationGeographique: string;
  quartier?: string;
  numeroTelephone: string;
  ordrePriorite: number;
}

export interface LeaveBalance {
  id: string;
  annee: number;
  typeConge: string;
  joursAcquis: number;
  joursPris: number;
  joursRestants: number;
  joursEnAttente: number;
}

class UserService {
  /**
   * Compléter le profil
   */
  async completeProfile(profileData: CompleteProfileData): Promise<any> {
    const { data } = await api.post('/users/profile/complete', profileData);
    return data.data;
  }

  /**
   * Mettre à jour le profil principal
   */
  async updateProfile(profileData: any): Promise<any> {
    const { data } = await api.put('/users/profile', profileData);
    return data.data;
  }

  /**
   * Télécharger une photo de profil
   */
  async uploadPhoto(file: File): Promise<{ photoUrl: string }> {
    const formData = new FormData();
    formData.append('photo', file);
    
    const { data } = await uploadFile('/users/profile/photo', formData);
    return data.data;
  }

  /**
   * Ajouter un contact d'urgence
   */
  async addEmergencyContact(contact: EmergencyContact): Promise<EmergencyContact> {
    const { data } = await api.post('/users/emergency-contacts', contact);
    return data.data;
  }

  /**
   * Mettre à jour un contact d'urgence
   */
  async updateEmergencyContact(
    contactId: string,
    contact: EmergencyContact
  ): Promise<EmergencyContact> {
    const { data } = await api.put(`/users/emergency-contacts/${contactId}`, contact);
    return data.data;
  }

  /**
   * Supprimer un contact d'urgence
   */
  async deleteEmergencyContact(contactId: string): Promise<void> {
    await api.delete(`/users/emergency-contacts/${contactId}`);
  }

  /**
   * Récupérer le solde de congés
   */
  async getLeaveBalance(annee?: number): Promise<LeaveBalance> {
    const { data } = await api.get('/users/leave-balance', {
      params: { annee },
    });
    return data.data;
  }

  /**
   * Récupérer l'équipe (pour managers)
   */
  async getTeam(): Promise<any[]> {
    const { data } = await api.get('/users/team');
    return data.data;
  }

  /**
   * Récupérer tous les employés (pour RH/Admin)
   */
  async getAllEmployees(filters?: {
    departement?: string;
    service?: string;
    statut?: string;
  }): Promise<any[]> {
    const { data } = await api.get('/users/employees', { params: filters });
    return data.data;
  }

  /**
   * Récupérer les statistiques RH
   */
  async getHRStats(): Promise<any> {
    const { data} = await api.get('/users/hr-stats');
    return data.data;
  }

  /**
   * Récupérer les nouveaux employés (profils récemment complétés)
   */
  async getNewEmployees(limit?: number): Promise<any[]> {
    const { data } = await api.get('/users/new-employees', {
      params: { limit },
    });
    return data.data;
  }

  /**
   * Récupérer les détails d'un employé
   */
  async getEmployeeDetails(employeeId: string): Promise<any> {
    const { data } = await api.get(`/users/${employeeId}/details`);
    return data.data;
  }

  /**
   * Créer un nouvel utilisateur (RH/Admin)
   */
  async createUser(userData: {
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
  }): Promise<any> {
    const { data } = await api.post('/users/create', userData);
    return data.data;
  }

  /**
   * Récupérer tous les rôles
   */
  async getRoles(): Promise<any[]> {
    const { data } = await api.get('/users/roles');
    return data.data;
  }

  /**
   * Récupérer toutes les positions
   */
  async getPositions(): Promise<any[]> {
    const { data } = await api.get('/users/positions');
    return data.data;
  }

  /**
   * Récupérer tous les managers
   */
  async getManagers(): Promise<any[]> {
    const { data } = await api.get('/users/managers');
    return data.data;
  }
}

export default new UserService();




