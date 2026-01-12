import nodemailer from 'nodemailer';

interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

interface WelcomeEmailData {
  nom: string;
  prenoms: string;
  email: string;
  matricule: string;
  motDePasse: string;
  roleNom: string;
}

class EmailService {
  private transporter: nodemailer.Transporter | null = null;

  constructor() {
    this.initializeTransporter();
  }

  private initializeTransporter() {
    // Vérifier si les variables d'environnement sont configurées
    if (!process.env.SMTP_HOST || !process.env.SMTP_USER) {
      console.warn('⚠️  Configuration SMTP manquante. Les emails ne seront pas envoyés.');
      console.warn('   Pour activer les emails, configurez les variables SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS dans .env');
      return;
    }

    try {
      this.transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: parseInt(process.env.SMTP_PORT || '587'),
        secure: process.env.SMTP_SECURE === 'true', // true pour port 465, false pour les autres ports
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });

      console.log('✅ Service Email initialisé avec succès');
    } catch (error) {
      console.error('❌ Erreur lors de l\'initialisation du service Email:', error);
    }
  }

  /**
   * Envoyer un email générique
   */
  async sendEmail(options: SendEmailOptions): Promise<void> {
    if (!this.transporter) {
      console.log('📧 [MODE TEST] Email non envoyé (SMTP non configuré)');
      console.log(`   À: ${options.to}`);
      console.log(`   Sujet: ${options.subject}`);
      console.log(`   Contenu: ${options.text || 'Voir HTML'}`);
      return;
    }

    try {
      const info = await this.transporter.sendMail({
        from: `"${process.env.SMTP_FROM_NAME || 'AGROCI RH'}" <${process.env.SMTP_FROM_EMAIL || process.env.SMTP_USER}>`,
        to: options.to,
        subject: options.subject,
        text: options.text,
        html: options.html,
      });

      console.log('✅ Email envoyé avec succès:', info.messageId);
    } catch (error) {
      console.error('❌ Erreur lors de l\'envoi de l\'email:', error);
      throw error;
    }
  }

  /**
   * Envoyer l'email de bienvenue
   */
  async sendWelcomeEmail(data: WelcomeEmailData): Promise<void> {
    const { nom, prenoms, email, matricule, motDePasse, roleNom } = data;

    const html = this.getWelcomeEmailTemplate(data);
    const text = `
Bienvenue chez AGROCI, ${prenoms} ${nom} !

Votre demande d'inscription a été validée avec succès. 

Vos informations de connexion :
- Email : ${email}
- Matricule : ${matricule}
- Mot de passe temporaire : ${motDePasse}
- Rôle : ${roleNom}

Pour vous connecter, rendez-vous sur : ${process.env.FRONTEND_URL || 'http://localhost:3000'}/login

IMPORTANT : Pour des raisons de sécurité, vous devrez changer votre mot de passe lors de votre première connexion.

Cordialement,
L'équipe RH d'AGROCI
    `.trim();

    await this.sendEmail({
      to: email,
      subject: '🎉 Bienvenue chez AGROCI - Votre compte a été créé',
      html,
      text,
    });
  }

  /**
   * Template HTML pour l'email de bienvenue
   */
  private getWelcomeEmailTemplate(data: WelcomeEmailData): string {
    const { nom, prenoms, email, matricule, motDePasse, roleNom } = data;
    const loginUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/login`;

    return `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Bienvenue chez AGROCI</title>
  <style>
    body {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      line-height: 1.6;
      color: #333;
      margin: 0;
      padding: 0;
      background-color: #f4f4f4;
    }
    .container {
      max-width: 600px;
      margin: 20px auto;
      background: white;
      border-radius: 10px;
      overflow: hidden;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    }
    .header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 30px;
      text-align: center;
    }
    .header h1 {
      margin: 0;
      font-size: 28px;
    }
    .content {
      padding: 30px;
    }
    .credentials {
      background: #f8f9fa;
      border-left: 4px solid #667eea;
      padding: 20px;
      margin: 20px 0;
      border-radius: 5px;
    }
    .credentials-item {
      margin: 10px 0;
    }
    .credentials-label {
      font-weight: bold;
      color: #667eea;
      display: inline-block;
      width: 150px;
    }
    .credentials-value {
      color: #333;
      font-family: monospace;
      background: white;
      padding: 5px 10px;
      border-radius: 3px;
      display: inline-block;
    }
    .button {
      display: inline-block;
      padding: 15px 30px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      text-decoration: none;
      border-radius: 5px;
      margin: 20px 0;
      font-weight: bold;
    }
    .warning {
      background: #fff3cd;
      border-left: 4px solid #ffc107;
      padding: 15px;
      margin: 20px 0;
      border-radius: 5px;
    }
    .footer {
      background: #f8f9fa;
      padding: 20px;
      text-align: center;
      color: #666;
      font-size: 12px;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🎉 Bienvenue chez AGROCI !</h1>
    </div>
    
    <div class="content">
      <p>Bonjour <strong>${prenoms} ${nom}</strong>,</p>
      
      <p>Nous sommes ravis de vous informer que votre demande d'inscription a été <strong>validée avec succès</strong> par notre équipe RH.</p>
      
      <p>Votre compte utilisateur a été créé et vous pouvez maintenant accéder à la plateforme AGROCI RH.</p>
      
      <div class="credentials">
        <h3 style="margin-top: 0; color: #667eea;">🔐 Vos identifiants de connexion</h3>
        <div class="credentials-item">
          <span class="credentials-label">Email :</span>
          <span class="credentials-value">${email}</span>
        </div>
        <div class="credentials-item">
          <span class="credentials-label">Matricule :</span>
          <span class="credentials-value">${matricule}</span>
        </div>
        <div class="credentials-item">
          <span class="credentials-label">Mot de passe :</span>
          <span class="credentials-value">${motDePasse}</span>
        </div>
        <div class="credentials-item">
          <span class="credentials-label">Rôle :</span>
          <span class="credentials-value">${roleNom}</span>
        </div>
      </div>
      
      <div class="warning">
        <strong>⚠️ Important :</strong> Pour des raisons de sécurité, vous devrez <strong>changer votre mot de passe</strong> lors de votre première connexion.
      </div>
      
      <div style="text-align: center;">
        <a href="${loginUrl}" class="button">Se connecter maintenant</a>
      </div>
      
      <p>Si vous avez des questions ou rencontrez des difficultés, n'hésitez pas à contacter notre équipe RH.</p>
      
      <p>Cordialement,<br>
      <strong>L'équipe RH d'AGROCI</strong></p>
    </div>
    
    <div class="footer">
      <p>Cet email a été envoyé automatiquement. Merci de ne pas y répondre.</p>
      <p>&copy; ${new Date().getFullYear()} AGROCI. Tous droits réservés.</p>
    </div>
  </div>
</body>
</html>
    `.trim();
  }

  /**
   * Envoyer un email de rejet
   */
  async sendRejectionEmail(email: string, nom: string, prenoms: string, commentaires?: string): Promise<void> {
    const html = `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 20px auto; background: white; border-radius: 10px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); }
    .header { background: #dc3545; color: white; padding: 30px; text-align: center; }
    .content { padding: 30px; }
    .footer { background: #f8f9fa; padding: 20px; text-align: center; color: #666; font-size: 12px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Réponse à votre demande d'inscription</h1>
    </div>
    <div class="content">
      <p>Bonjour ${prenoms} ${nom},</p>
      <p>Nous avons examiné votre demande d'inscription à la plateforme AGROCI RH.</p>
      <p>Malheureusement, nous ne sommes pas en mesure de donner suite à votre demande pour le moment.</p>
      ${commentaires ? `<p><strong>Commentaires :</strong> ${commentaires}</p>` : ''}
      <p>Si vous pensez qu'il s'agit d'une erreur ou si vous souhaitez plus d'informations, n'hésitez pas à contacter notre service RH.</p>
      <p>Cordialement,<br><strong>L'équipe RH d'AGROCI</strong></p>
    </div>
    <div class="footer">
      <p>&copy; ${new Date().getFullYear()} AGROCI. Tous droits réservés.</p>
    </div>
  </div>
</body>
</html>
    `.trim();

    const text = `
Bonjour ${prenoms} ${nom},

Nous avons examiné votre demande d'inscription à la plateforme AGROCI RH.

Malheureusement, nous ne sommes pas en mesure de donner suite à votre demande pour le moment.

${commentaires ? `Commentaires : ${commentaires}` : ''}

Si vous pensez qu'il s'agit d'une erreur ou si vous souhaitez plus d'informations, n'hésitez pas à contacter notre service RH.

Cordialement,
L'équipe RH d'AGROCI
    `.trim();

    await this.sendEmail({
      to: email,
      subject: 'Réponse à votre demande d\'inscription - AGROCI',
      html,
      text,
    });
  }
}

export default new EmailService();






