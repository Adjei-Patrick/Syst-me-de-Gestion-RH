import { prisma } from '../config/database';
import { emailTransporter, emailTemplates } from '../config/email.config';
import { Server as SocketServer } from 'socket.io';

class NotificationService {
  private io: SocketServer | null = null;

  /**
   * Initialiser Socket.IO
   */
  setSocketIO(socketIO: SocketServer) {
    this.io = socketIO;
  }

  /**
   * Créer une notification
   */
  private async createNotification(data: {
    userId: string;
    type: 'EMAIL' | 'IN_APP' | 'SMS' | 'PUSH';
    categorie: string;
    titre: string;
    message: string;
    lienAction?: string;
    metadata?: any;
  }) {
    const notification = await prisma.notification.create({
      data: {
        userId: data.userId,
        type: data.type,
        categorie: data.categorie as any,
        titre: data.titre,
        message: data.message,
        lienAction: data.lienAction,
        metadata: data.metadata,
        estLu: false,
      },
    });

    // Envoyer en temps réel via Socket.IO
    if (this.io && data.type === 'IN_APP') {
      this.io.to(`user-${data.userId}`).emit('notification', notification);
    }

    return notification;
  }

  /**
   * Envoyer un email
   */
  private async sendEmail(to: string, subject: string, html: string) {
    try {
      await emailTransporter.sendMail({
        from: process.env.EMAIL_FROM,
        to,
        subject,
        html,
      });
    } catch (error) {
      console.error('❌ Error sending email:', error);
    }
  }

  /**
   * Notifier une nouvelle demande d'absence
   */
  async notifyAbsenceRequest(requestId: string, validatorId: string) {
    const request = await prisma.absenceRequest.findUnique({
      where: { id: requestId },
      include: {
        user: true,
        typeAbsence: true,
      },
    });

    if (!request) return;

    const validator = await prisma.user.findUnique({
      where: { id: validatorId },
    });

    if (!validator) return;

    // Notification in-app
    await this.createNotification({
      userId: validatorId,
      type: 'IN_APP',
      categorie: 'DEMANDE_ABSENCE',
      titre: 'Nouvelle demande d\'absence',
      message: `${request.user.prenoms} ${request.user.nom} a soumis une demande de ${request.typeAbsence.libelle}`,
      lienAction: `/dashboard/validations/${requestId}`,
      metadata: { requestId },
    });

    // Email
    const emailData = emailTemplates.absenceRequestSubmitted({
      employeeName: `${request.user.prenoms} ${request.user.nom}`,
      absenceType: request.typeAbsence.libelle,
      startDate: request.dateDebut.toLocaleDateString('fr-FR'),
      endDate: request.dateFin.toLocaleDateString('fr-FR'),
      duration: `${request.dureeJours} jour(s)`,
    });

    await this.sendEmail(validator.email, emailData.subject, emailData.html);
  }

  /**
   * Notifier l'approbation d'une demande
   */
  async notifyAbsenceApproved(requestId: string, userId: string) {
    const request = await prisma.absenceRequest.findUnique({
      where: { id: requestId },
      include: {
        typeAbsence: true,
        user: true,
      },
    });

    if (!request) return;

    // Notification in-app
    await this.createNotification({
      userId,
      type: 'IN_APP',
      categorie: 'VALIDATION',
      titre: 'Demande approuvée',
      message: `Votre demande de ${request.typeAbsence.libelle} a été approuvée`,
      lienAction: `/dashboard/absences/${requestId}`,
      metadata: { requestId },
    });

    // Email
    const emailData = emailTemplates.absenceRequestApproved({
      employeeName: `${request.user.prenoms} ${request.user.nom}`,
      absenceType: request.typeAbsence.libelle,
      validatorName: 'Service RH',
      level: 'Validation finale',
    });

    await this.sendEmail(request.user.email, emailData.subject, emailData.html);
  }

  /**
   * Notifier le rejet d'une demande
   */
  async notifyAbsenceRejected(
    requestId: string,
    userId: string,
    validatorId: string,
    reason: string
  ) {
    const request = await prisma.absenceRequest.findUnique({
      where: { id: requestId },
      include: {
        typeAbsence: true,
        user: true,
      },
    });

    if (!request) return;

    const validator = await prisma.user.findUnique({
      where: { id: validatorId },
    });

    if (!validator) return;

    // Notification in-app
    await this.createNotification({
      userId,
      type: 'IN_APP',
      categorie: 'VALIDATION',
      titre: 'Demande rejetée',
      message: `Votre demande de ${request.typeAbsence.libelle} a été rejetée`,
      lienAction: `/dashboard/absences/${requestId}`,
      metadata: { requestId, reason },
    });

    // Email
    const emailData = emailTemplates.absenceRequestRejected({
      employeeName: `${request.user.prenoms} ${request.user.nom}`,
      absenceType: request.typeAbsence.libelle,
      validatorName: `${validator.prenoms} ${validator.nom}`,
      reason,
    });

    await this.sendEmail(request.user.email, emailData.subject, emailData.html);
  }

  /**
   * Notifier la progression de la validation
   */
  async notifyAbsenceProgressUpdate(
    requestId: string,
    userId: string,
    level: number
  ) {
    const request = await prisma.absenceRequest.findUnique({
      where: { id: requestId },
      include: {
        typeAbsence: true,
      },
    });

    if (!request) return;

    const levelNames = ['', 'supérieur hiérarchique', 'directeur de département', 'service RH'];

    await this.createNotification({
      userId,
      type: 'IN_APP',
      categorie: 'VALIDATION',
      titre: 'Demande en cours de validation',
      message: `Votre demande de ${request.typeAbsence.libelle} a été approuvée par votre ${levelNames[level]}`,
      lienAction: `/dashboard/absences/${requestId}`,
      metadata: { requestId, level },
    });
  }

  /**
   * Envoyer un email de bienvenue
   */
  async sendWelcomeEmail(userId: string, temporaryPassword?: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) return;

    const emailData = emailTemplates.welcomeEmail({
      name: `${user.prenoms} ${user.nom}`,
      email: user.email,
      temporaryPassword,
    });

    await this.sendEmail(user.email, emailData.subject, emailData.html);

    await this.createNotification({
      userId,
      type: 'IN_APP',
      categorie: 'SYSTEME',
      titre: 'Bienvenue chez AGROCI',
      message: 'Complétez votre profil pour commencer',
      lienAction: '/profile/complete',
    });
  }

  /**
   * Marquer une notification comme lue
   */
  async markAsRead(notificationId: string, userId: string) {
    await prisma.notification.update({
      where: {
        id: notificationId,
        userId,
      },
      data: {
        estLu: true,
        dateLecture: new Date(),
      },
    });
  }

  /**
   * Marquer toutes les notifications comme lues
   */
  async markAllAsRead(userId: string) {
    await prisma.notification.updateMany({
      where: {
        userId,
        estLu: false,
      },
      data: {
        estLu: true,
        dateLecture: new Date(),
      },
    });
  }

  /**
   * Récupérer les notifications d'un utilisateur
   */
  async getUserNotifications(userId: string, limit: number = 50) {
    return prisma.notification.findMany({
      where: { userId },
      orderBy: { dateEnvoi: 'desc' },
      take: limit,
    });
  }

  /**
   * Compter les notifications non lues
   */
  async countUnread(userId: string) {
    return prisma.notification.count({
      where: {
        userId,
        estLu: false,
      },
    });
  }
}

export default new NotificationService();





