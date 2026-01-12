import axios, { AxiosError, AxiosRequestConfig } from 'axios';
import toast from 'react-hot-toast';

// Configuration de base d'Axios
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercepteur de requête pour ajouter le token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Intercepteur de réponse pour gérer les erreurs
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error: AxiosError<any>) => {
    // Vérifier si les toasts sont désactivés pour cette requête
    const config = error.config as any;
    const skipToast = config?.skipErrorToast === true;

    // Erreur réseau
    if (!error.response) {
      if (!skipToast) {
        toast.error('Erreur de connexion au serveur');
      }
      return Promise.reject(error);
    }

    const { status, data } = error.response;

    // Token expiré
    if (status === 401) {
      const message = data?.message || 'Session expirée';
      
      // Rediriger vers la page de connexion
      if (message.includes('Token') || message.includes('expir')) {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        window.location.href = '/login';
        if (!skipToast) {
          toast.error('Votre session a expiré. Veuillez vous reconnecter.');
        }
      } else {
        if (!skipToast) {
          toast.error(message);
        }
      }
    }
    // Erreur d'autorisation
    else if (status === 403) {
      if (!skipToast) {
        toast.error('Vous n\'avez pas les permissions nécessaires');
      }
    }
    // Erreur de validation
    else if (status === 400) {
      if (!skipToast) {
        const message = data?.message || 'Erreur de validation';
        toast.error(message);
        
        // Afficher les erreurs de validation détaillées
        if (data?.errors && Array.isArray(data.errors)) {
          data.errors.forEach((err: any) => {
            toast.error(`${err.field}: ${err.message}`);
          });
        }
      }
    }
    // Erreur non trouvée (404) - NE PAS afficher de toast automatiquement
    else if (status === 404) {
      // Laisser le composant gérer l'affichage de l'erreur
      console.log('Ressource non trouvée (404):', data?.message);
    }
    // Erreur serveur (500+) - NE PAS afficher de toast automatiquement
    else if (status >= 500) {
      // Laisser le composant gérer l'affichage de l'erreur
      console.error('Erreur serveur:', data?.message);
    }
    // Autres erreurs
    else {
      if (!skipToast) {
        toast.error(data?.message || 'Une erreur est survenue');
      }
    }

    return Promise.reject(error);
  }
);

// Helper pour les requêtes avec upload de fichiers
export const uploadFile = async (
  endpoint: string,
  formData: FormData,
  config?: AxiosRequestConfig
) => {
  return api.post(endpoint, formData, {
    ...config,
    headers: {
      ...config?.headers,
      'Content-Type': 'multipart/form-data',
    },
  });
};

export default api;






