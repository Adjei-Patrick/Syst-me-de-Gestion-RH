import { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { io, Socket } from 'socket.io-client';
import { toast } from 'react-hot-toast';

interface Notification {
  id: string;
  titre: string;
  message: string;
  type: 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR';
  lu: boolean;
  createdAt: string;
  lienAction?: string;
}

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

export const useNotifications = () => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const queryClient = useQueryClient();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      console.log('⚠️ Pas de token, pas de connexion aux notifications');
      return;
    }

    console.log('🔄 Tentative de connexion aux notifications...');

    // Connexion Socket.IO
    const socketInstance = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 5,
    });

    socketInstance.on('connect', () => {
      console.log('✅ Connecté au serveur de notifications Socket.IO');
    });

    socketInstance.on('disconnect', () => {
      console.log('❌ Déconnecté du serveur de notifications');
    });

    socketInstance.on('connect_error', (error) => {
      console.error('❌ Erreur de connexion Socket.IO:', error.message);
    });

    // Écouter les nouvelles notifications
    socketInstance.on('nouvelle-notification', (notification: Notification) => {
      console.log('🔔 Nouvelle notification reçue:', notification);
      
      // Ajouter la notification à la liste
      setNotifications((prev) => [notification, ...prev]);
      setUnreadCount((prev) => prev + 1);

      // Afficher un toast
      const toastMessage = `${notification.titre}\n${notification.message}`;

      switch (notification.type) {
        case 'SUCCESS':
          toast.success(toastMessage);
          break;
        case 'WARNING':
          toast(toastMessage, { icon: '⚠️' });
          break;
        case 'ERROR':
          toast.error(toastMessage);
          break;
        default:
          toast(toastMessage, { icon: '🔔' });
      }

      // Invalider les requêtes pour rafraîchir les données
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['pending-validations'] });
      queryClient.invalidateQueries({ queryKey: ['absence-requests'] });
    });

    // Écouter les mises à jour de statut de demande
    socketInstance.on('demande-validee', (data: any) => {
      console.log('✅ Demande validée:', data);
      toast.success(`Votre demande d'absence a été ${data.statut === 'APPROUVEE' ? 'approuvée' : 'rejetée'}`);
      
      // Rafraîchir les données
      queryClient.invalidateQueries({ queryKey: ['absence-requests'] });
      queryClient.invalidateQueries({ queryKey: ['my-absences'] });
      queryClient.invalidateQueries({ queryKey: ['absence-stats'] });
    });

    // Écouter les nouvelles demandes
    socketInstance.on('nouvelle-demande', (data: any) => {
      console.log('📝 Nouvelle demande:', data);
      
      // Rafraîchir les validations en attente
      queryClient.invalidateQueries({ queryKey: ['pending-validations'] });
      queryClient.invalidateQueries({ queryKey: ['my-team-validations'] });
      queryClient.invalidateQueries({ queryKey: ['pending-validations-rh'] });
    });

    setSocket(socketInstance);

    // Nettoyage à la déconnexion
    return () => {
      socketInstance.disconnect();
    };
  }, [queryClient]);

  const markAsRead = (notificationId: string) => {
    setNotifications((prev) =>
      prev.map((n) =>
        n.id === notificationId ? { ...n, lu: true } : n
      )
    );
    setUnreadCount((prev) => Math.max(0, prev - 1));
  };

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, lu: true })));
    setUnreadCount(0);
  };

  const clearNotification = (notificationId: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== notificationId));
  };

  return {
    socket,
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    clearNotification,
  };
};

