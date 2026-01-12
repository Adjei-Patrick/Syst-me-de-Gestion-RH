import api from '../lib/api';

export interface LoginCredentials {
  email?: string;
  username?: string;
  password: string;
}

export interface RegisterData {
  matricule: string;
  email: string;
  password: string;
  nom: string;
  prenoms: string;
  genre?: string;
  dateNaissance?: string;
}

export interface User {
  id: string;
  matricule: string;
  email: string;
  nom: string;
  prenoms: string;
  photoProfile?: string;
  premiereConnexion: boolean;
  roles: string[];
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

class AuthService {
  /**
   * Connexion
   */
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const { data } = await api.post('/auth/login', credentials);
    
    // Sauvegarder les tokens et l'utilisateur
    localStorage.setItem('accessToken', data.data.accessToken);
    localStorage.setItem('refreshToken', data.data.refreshToken);
    localStorage.setItem('user', JSON.stringify(data.data.user));
    
    return data.data;
  }

  /**
   * Connexion LDAP
   */
  async loginLDAP(credentials: LoginCredentials): Promise<AuthResponse> {
    const { data } = await api.post('/auth/login-ldap', credentials);
    
    localStorage.setItem('accessToken', data.data.accessToken);
    localStorage.setItem('refreshToken', data.data.refreshToken);
    localStorage.setItem('user', JSON.stringify(data.data.user));
    
    return data.data;
  }

  /**
   * Inscription
   */
  async register(registerData: RegisterData): Promise<void> {
    await api.post('/auth/register', registerData);
  }

  /**
   * Déconnexion
   */
  logout(): void {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    window.location.href = '/login';
  }

  /**
   * Récupérer le profil
   */
  async getProfile(): Promise<User> {
    const { data } = await api.get('/auth/profile');
    
    // Mettre à jour l'utilisateur dans le localStorage
    localStorage.setItem('user', JSON.stringify(data.data));
    
    return data.data;
  }

  /**
   * Changer le mot de passe
   */
  async changePassword(oldPassword: string, newPassword: string): Promise<void> {
    await api.post('/auth/change-password', { oldPassword, newPassword });
  }

  /**
   * Obtenir l'utilisateur courant depuis le localStorage
   */
  getCurrentUser(): User | null {
    const userStr = localStorage.getItem('user');
    if (!userStr) return null;
    
    try {
      return JSON.parse(userStr);
    } catch {
      return null;
    }
  }

  /**
   * Vérifier si l'utilisateur est connecté
   */
  isAuthenticated(): boolean {
    return !!localStorage.getItem('accessToken');
  }

  /**
   * Vérifier si l'utilisateur a un rôle
   */
  hasRole(role: string): boolean {
    const user = this.getCurrentUser();
    return user?.roles?.includes(role) || false;
  }

  /**
   * Vérifier si l'utilisateur a au moins un des rôles
   */
  hasAnyRole(roles: string[]): boolean {
    const user = this.getCurrentUser();
    if (!user?.roles) return false;
    return roles.some(role => user.roles.includes(role));
  }
}

export default new AuthService();






