import { Request, Response } from 'express';
import { asyncHandler } from '../middleware/error.middleware';
import notificationService from '../services/notification.service';

export class NotificationController {
  /**
   * Récupérer les notifications de l'utilisateur
   */
  getNotifications = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;
    const { limit } = req.query;

    const notifications = await notificationService.getUserNotifications(
      userId,
      limit ? parseInt(limit as string) : undefined
    );

    res.json({
      success: true,
      data: notifications,
    });
  });

  /**
   * Compter les notifications non lues
   */
  getUnreadCount = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;

    const count = await notificationService.countUnread(userId);

    res.json({
      success: true,
      data: { count },
    });
  });

  /**
   * Marquer une notification comme lue
   */
  markAsRead = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;
    const { id } = req.params;

    await notificationService.markAsRead(id, userId);

    res.json({
      success: true,
      message: 'Notification marquée comme lue',
    });
  });

  /**
   * Marquer toutes les notifications comme lues
   */
  markAllAsRead = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;

    await notificationService.markAllAsRead(userId);

    res.json({
      success: true,
      message: 'Toutes les notifications marquées comme lues',
    });
  });
}

export default new NotificationController();





