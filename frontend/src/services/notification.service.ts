import api from '../lib/api';

export interface Notification {
  id: string;
  type: string;
  categorie: string;
  titre: string;
  message: string;
  lienAction?: string;
  estLu: boolean;
  dateEnvoi: string;
  dateLecture?: string;
}

class NotificationService {
  /**
   * Récupérer les notifications
   */
  async getNotifications(limit?: number): Promise<Notification[]> {
    const { data } = await api.get('/notifications', {
      params: { limit },
    });
    return data.data;
  }

  /**
   * Compter les notifications non lues
   */
  async getUnreadCount(): Promise<number> {
    const { data } = await api.get('/notifications/unread-count');
    return data.data.count;
  }

  /**
   * Marquer comme lue
   */
  async markAsRead(notificationId: string): Promise<void> {
    await api.put(`/notifications/${notificationId}/read`);
  }

  /**
   * Marquer toutes comme lues
   */
  async markAllAsRead(): Promise<void> {
    await api.put('/notifications/mark-all-read');
  }

  /**
   * Supprimer une notification
   */
  async deleteNotification(notificationId: string): Promise<void> {
    await api.delete(`/notifications/${notificationId}`);
  }
}

export default new NotificationService();



