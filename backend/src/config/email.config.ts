import nodemailer from 'nodemailer';

// Configuration du transporteur email
export const emailTransporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
});

// Test de la connexion email
export const testEmailConnection = async () => {
  try {
    await emailTransporter.verify();
    console.log('✅ Email server connected successfully');
  } catch (error) {
    console.error('❌ Email server connection failed:', error);
  }
};

// Templates d'emails
export const emailTemplates = {
  absenceRequestSubmitted: (data: {
    employeeName: string;
    absenceType: string;
    startDate: string;
    endDate: string;
    duration: string;
  }) => ({
    subject: `Nouvelle demande d'absence - ${data.absenceType}`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #4CAF50 0%, #1E3A5F 100%); color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border: 1px solid #ddd; }
            .info-box { background: white; padding: 15px; margin: 15px 0; border-left: 4px solid #4CAF50; border-radius: 4px; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
            .button { display: inline-block; padding: 12px 30px; background: #4CAF50; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🏢 AGROCI - Gestion RH</h1>
            </div>
            <div class="content">
              <h2>Nouvelle demande d'absence</h2>
              <p>Bonjour,</p>
              <p>Une nouvelle demande d'absence a été soumise et nécessite votre validation.</p>
              
              <div class="info-box">
                <p><strong>Employé :</strong> ${data.employeeName}</p>
                <p><strong>Type d'absence :</strong> ${data.absenceType}</p>
                <p><strong>Date de début :</strong> ${data.startDate}</p>
                <p><strong>Date de fin :</strong> ${data.endDate}</p>
                <p><strong>Durée :</strong> ${data.duration}</p>
              </div>
              
              <center>
                <a href="${process.env.API_URL}/dashboard/validations" class="button">
                  Voir la demande
                </a>
              </center>
            </div>
            <div class="footer">
              <p>Cet email a été envoyé automatiquement. Merci de ne pas y répondre.</p>
              <p>&copy; ${new Date().getFullYear()} AGROCI - Tous droits réservés</p>
            </div>
          </div>
        </body>
      </html>
    `,
  }),

  absenceRequestApproved: (data: {
    employeeName: string;
    absenceType: string;
    validatorName: string;
    level: string;
  }) => ({
    subject: `Demande d'absence approuvée - ${data.absenceType}`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #4CAF50 0%, #1E3A5F 100%); color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border: 1px solid #ddd; }
            .success-icon { font-size: 64px; text-align: center; margin: 20px 0; }
            .info-box { background: white; padding: 15px; margin: 15px 0; border-left: 4px solid #4CAF50; border-radius: 4px; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🏢 AGROCI - Gestion RH</h1>
            </div>
            <div class="content">
              <div class="success-icon">✅</div>
              <h2 style="text-align: center; color: #4CAF50;">Demande approuvée</h2>
              <p>Bonjour ${data.employeeName},</p>
              <p>Votre demande d'absence (${data.absenceType}) a été <strong>approuvée</strong> par ${data.validatorName} (${data.level}).</p>
              
              <div class="info-box">
                <p>Votre demande passe maintenant au niveau de validation suivant.</p>
              </div>
            </div>
            <div class="footer">
              <p>Cet email a été envoyé automatiquement. Merci de ne pas y répondre.</p>
              <p>&copy; ${new Date().getFullYear()} AGROCI - Tous droits réservés</p>
            </div>
          </div>
        </body>
      </html>
    `,
  }),

  absenceRequestRejected: (data: {
    employeeName: string;
    absenceType: string;
    validatorName: string;
    reason: string;
  }) => ({
    subject: `Demande d'absence rejetée - ${data.absenceType}`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #4CAF50 0%, #1E3A5F 100%); color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border: 1px solid #ddd; }
            .warning-icon { font-size: 64px; text-align: center; margin: 20px 0; }
            .info-box { background: white; padding: 15px; margin: 15px 0; border-left: 4px solid #f44336; border-radius: 4px; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🏢 AGROCI - Gestion RH</h1>
            </div>
            <div class="content">
              <div class="warning-icon">❌</div>
              <h2 style="text-align: center; color: #f44336;">Demande rejetée</h2>
              <p>Bonjour ${data.employeeName},</p>
              <p>Votre demande d'absence (${data.absenceType}) a été <strong>rejetée</strong> par ${data.validatorName}.</p>
              
              <div class="info-box">
                <p><strong>Raison :</strong></p>
                <p>${data.reason}</p>
              </div>
              
              <p>Vous pouvez soumettre une nouvelle demande si nécessaire.</p>
            </div>
            <div class="footer">
              <p>Cet email a été envoyé automatiquement. Merci de ne pas y répondre.</p>
              <p>&copy; ${new Date().getFullYear()} AGROCI - Tous droits réservés</p>
            </div>
          </div>
        </body>
      </html>
    `,
  }),

  welcomeEmail: (data: {
    name: string;
    email: string;
    temporaryPassword?: string;
  }) => ({
    subject: 'Bienvenue chez AGROCI',
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #4CAF50 0%, #1E3A5F 100%); color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border: 1px solid #ddd; }
            .credentials { background: #fff3cd; padding: 15px; margin: 15px 0; border-radius: 4px; border: 1px solid #ffc107; }
            .button { display: inline-block; padding: 12px 30px; background: #4CAF50; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🏢 Bienvenue chez AGROCI</h1>
            </div>
            <div class="content">
              <h2>Bonjour ${data.name},</h2>
              <p>Bienvenue dans le système de gestion RH d'AGROCI !</p>
              <p>Votre compte a été créé avec succès. Voici vos informations de connexion :</p>
              
              ${data.temporaryPassword ? `
                <div class="credentials">
                  <p><strong>Email :</strong> ${data.email}</p>
                  <p><strong>Mot de passe temporaire :</strong> ${data.temporaryPassword}</p>
                  <p style="color: #856404; margin-top: 10px;">
                    ⚠️ Vous devrez changer ce mot de passe lors de votre première connexion.
                  </p>
                </div>
              ` : `
                <div class="credentials">
                  <p>Vous pouvez vous connecter avec vos identifiants Active Directory.</p>
                </div>
              `}
              
              <center>
                <a href="${process.env.API_URL}/login" class="button">
                  Se connecter
                </a>
              </center>
              
              <p style="margin-top: 20px;">
                <strong>Que faire après votre première connexion ?</strong>
              </p>
              <ul>
                <li>Compléter votre profil personnel</li>
                <li>Ajouter vos contacts d'urgence</li>
                <li>Consulter votre solde de congés</li>
                <li>Soumettre vos demandes d'absence</li>
              </ul>
            </div>
            <div class="footer">
              <p>Si vous n'avez pas demandé ce compte, veuillez contacter le service RH.</p>
              <p>&copy; ${new Date().getFullYear()} AGROCI - Tous droits réservés</p>
            </div>
          </div>
        </body>
      </html>
    `,
  }),
};



