# 📧 Configuration des Emails - AGROCI RH

## Installation

Installez d'abord le package `nodemailer` :

```bash
cd backend
npm install nodemailer @types/nodemailer
```

## Variables d'Environnement

Ajoutez les variables suivantes à votre fichier `.env` :

```env
# Configuration SMTP pour l'envoi d'emails
SMTP_HOST="smtp.gmail.com"
SMTP_PORT=587
SMTP_USER="votre-email@agroci.com"
SMTP_PASS="votre-mot-de-passe-application"
SMTP_SECURE="false"
SMTP_FROM_NAME="AGROCI RH"
SMTP_FROM_EMAIL="rh@agroci.com"

# URL du frontend (pour les liens dans les emails)
FRONTEND_URL="http://localhost:3000"
```

## Configurations Courantes

### Gmail

```env
SMTP_HOST="smtp.gmail.com"
SMTP_PORT=587
SMTP_USER="votre-email@gmail.com"
SMTP_PASS="votre-mot-de-passe-application"
SMTP_SECURE="false"
```

**⚠️ Important pour Gmail:**
- Vous devez activer l'authentification à 2 facteurs
- Créer un "mot de passe d'application" : https://myaccount.google.com/apppasswords
- Utilisez ce mot de passe d'application dans `SMTP_PASS`

### Outlook / Office 365

```env
SMTP_HOST="smtp.office365.com"
SMTP_PORT=587
SMTP_USER="votre-email@outlook.com"
SMTP_PASS="votre-mot-de-passe"
SMTP_SECURE="false"
```

### SendGrid

```env
SMTP_HOST="smtp.sendgrid.net"
SMTP_PORT=587
SMTP_USER="apikey"
SMTP_PASS="votre-clé-api-sendgrid"
SMTP_SECURE="false"
```

**📝 Note:** SendGrid est recommandé pour la production car il est plus fiable et offre de meilleures statistiques.

### Mailtrap (Pour le développement/testing)

```env
SMTP_HOST="smtp.mailtrap.io"
SMTP_PORT=2525
SMTP_USER="votre-username-mailtrap"
SMTP_PASS="votre-password-mailtrap"
SMTP_SECURE="false"
```

**✅ Recommandé pour le développement:** Mailtrap capture tous les emails envoyés sans les délivrer réellement. Parfait pour tester !

## Mode Sans Configuration

Si aucune configuration SMTP n'est fournie, le service fonctionne en **mode test** :
- Les emails ne sont pas réellement envoyés
- Ils sont affichés dans la console du serveur
- L'application continue de fonctionner normalement

```
⚠️  Configuration SMTP manquante. Les emails ne seront pas envoyés.
📧 [MODE TEST] Email non envoyé (SMTP non configuré)
   À: test@example.com
   Sujet: Bienvenue chez AGROCI
```

## Types d'Emails Envoyés

### 1. Email de Bienvenue
Envoyé automatiquement lorsqu'une demande d'inscription est **approuvée** par RH.

**Contenu:**
- Nom et prénom de l'employé
- Matricule attribué
- Email de connexion
- Mot de passe temporaire
- Rôle attribué
- Lien direct vers la page de connexion

### 2. Email de Rejet
Envoyé automatiquement lorsqu'une demande d'inscription est **rejetée** par RH.

**Contenu:**
- Message de rejet poli
- Commentaires RH (optionnel)
- Contact du service RH

## Test de la Configuration

Pour tester votre configuration SMTP :

1. Lancez le serveur backend :
```bash
cd backend
npm run dev
```

2. Créez une demande d'inscription depuis : http://localhost:3000/register

3. Connectez-vous en tant que RH : rh@agroci.com / Rh@123456

4. Allez sur : http://localhost:3000/hr/registration-requests

5. Approuvez la demande en remplissant tous les champs

6. Vérifiez :
   - Les logs du serveur pour confirmation
   - La boîte mail de l'utilisateur créé

## Dépannage

### ❌ "Error: Invalid login"
- Vérifiez vos identifiants SMTP
- Pour Gmail, assurez-vous d'utiliser un mot de passe d'application

### ❌ "Error: Connection timeout"
- Vérifiez que `SMTP_HOST` et `SMTP_PORT` sont corrects
- Vérifiez que votre firewall n'bloque pas le port

### ❌ "Error: self signed certificate"
- Ajoutez `NODE_TLS_REJECT_UNAUTHORIZED=0` à votre `.env` (développement uniquement !)

### ⚠️  Les emails vont dans les spams
- Configurez un domaine personnalisé avec SPF/DKIM
- Utilisez un service comme SendGrid ou Mailgun
- Évitez d'envoyer depuis Gmail/Outlook en production

## Sécurité

### ✅ Bonnes Pratiques

1. **Ne commitez JAMAIS votre `.env`** - Il contient vos mots de passe !
2. **Utilisez des mots de passe d'application** pour Gmail
3. **En production, utilisez un service SMTP dédié** (SendGrid, Mailgun, Amazon SES)
4. **Chiffrez les mots de passe SMTP** dans votre hébergement
5. **Limitez les taux d'envoi** pour éviter d'être blacklisté

### 🔒 Variables Sensibles

Les variables suivantes ne doivent JAMAIS être exposées publiquement :
- `SMTP_USER`
- `SMTP_PASS`

## Production

Pour la production, utilisez un service professionnel :

- **SendGrid** : 100 emails/jour gratuits, puis $19.95/mois
- **Mailgun** : 5,000 emails/mois gratuits
- **Amazon SES** : $0.10 / 1,000 emails
- **Postmark** : Excellent pour les emails transactionnels

## Architecture

```
backend/src/services/email.service.ts
  ├─ sendEmail()            → Méthode générique
  ├─ sendWelcomeEmail()     → Email de bienvenue
  └─ sendRejectionEmail()   → Email de rejet

backend/src/services/registration.service.ts
  └─ validateRegistration()
      ├─ APPROUVEE → emailService.sendWelcomeEmail()
      └─ REJETEE → emailService.sendRejectionEmail()
```

## Logs

Les emails envoyés sont loggés dans la console :

```
✅ Service Email initialisé avec succès
✅ Email envoyé avec succès: <message-id@smtp.gmail.com>
✅ Email de bienvenue envoyé à test@example.com
```

En cas d'erreur :

```
❌ Erreur lors de l'envoi de l'email: Error: Invalid login
⚠️  Erreur lors de l'envoi de l'email de bienvenue: [error details]
```

**Note:** Les erreurs d'email n'empêchent PAS la création du compte. Le compte est créé même si l'email échoue.

## Support

Pour toute question sur la configuration des emails, consultez :
- Documentation Nodemailer : https://nodemailer.com/
- Configuration Gmail : https://support.google.com/accounts/answer/185833
- Configuration SendGrid : https://docs.sendgrid.com/for-developers/sending-email/integrating-with-the-smtp-api






