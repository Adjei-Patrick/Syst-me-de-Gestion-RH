# 🚀 Guide de Démarrage Rapide - AGROCI RH

## ⚡ Démarrage en 3 Étapes

### ✅ Étape 1 : Préparer le Backend

Ouvrez un **nouveau terminal** et exécutez :

```powershell
cd backend

# Installer nodemailer (obligatoire pour les emails)
npm install nodemailer @types/nodemailer

# Générer le client Prisma
npx prisma generate

# Lancer le serveur backend
npm run dev
```

**✅ Attendez de voir :**
```
✅ Database connected successfully
🚀 Server running on port 5000
⚡ Server is ready!
```

**⚠️ GARDEZ ce terminal OUVERT !**

---

### ✅ Étape 2 : Lancer le Frontend

Ouvrez un **NOUVEAU terminal** (ne fermez pas le premier) et exécutez :

```powershell
cd frontend

# Lancer le serveur frontend
npm run dev
```

**✅ Attendez de voir :**
```
VITE v4.x.x ready in xxx ms
➜  Local:   http://localhost:3000/
```

**⚠️ GARDEZ ce terminal OUVERT aussi !**

---

### ✅ Étape 3 : Tester l'Application

**Ouvrez votre navigateur** et allez sur : **http://localhost:3000**

---

## 🧪 Tester le Système d'Inscription

### 1️⃣ Créer une Demande d'Inscription

1. Allez sur : **http://localhost:3000/login**
2. Cliquez sur le lien **"Créez un compte"** (en vert, en bas)
3. Remplissez le formulaire :
   - **Nom** : Test
   - **Prénom** : Utilisateur
   - **Email** : test.inscription@example.com
   - **Téléphone** : +225 0123456789
   - **Poste occupé** : Développeur
   - **Département souhaité** : IT
4. Cliquez sur **"Soumettre ma demande"**
5. ✅ **Vous devriez voir** la page de confirmation

### 2️⃣ Gérer la Demande (RH)

1. Retournez sur : **http://localhost:3000/login**
2. Connectez-vous en tant que RH :
   - **Email** : `rh@agroci.com`
   - **Mot de passe** : `Rh@123456`
3. ✅ **Vérifiez la notification** : Cliquez sur la cloche 🔔 (en haut à droite)
   - Vous devriez voir : "Nouvelle demande d'inscription : Test Utilisateur"
4. Cliquez sur **"Demandes d'inscription"** (carte jaune dans le dashboard)
5. Cliquez sur **"Traiter"** pour la demande
6. Dans le modal, remplissez :
   - **Décision** : Cliquez sur "Approuver" (vert)
   - **Matricule** : `TEST001`
   - **Rôle** : Sélectionnez "Employé"
   - **Mot de passe** : Cliquez sur "Générer" (ou entrez `Temp123456!`)
   - Position et Hiérarchie : *Optionnel, laissez vide pour l'instant*
7. Cliquez sur **"Approuver et Créer le Compte"**
8. ✅ **Vous devriez voir** un message de succès

### 3️⃣ Se Connecter avec le Nouveau Compte

1. **Déconnectez-vous** (menu utilisateur en haut à droite)
2. **Connectez-vous** avec les nouveaux identifiants :
   - **Email** : `test.inscription@example.com`
   - **Mot de passe** : `Temp123456!` (celui que vous avez généré)
3. ✅ **Vous devriez être redirigé** vers le formulaire de complétion de profil
4. Remplissez le formulaire et validez
5. ✅ **Vous accédez maintenant** au dashboard employé

---

## 📧 Configuration des Emails (Optionnel)

Par défaut, l'application fonctionne en **MODE TEST** : les emails sont affichés dans la console du backend au lieu d'être réellement envoyés.

### Pour Activer l'Envoi Réel d'Emails

1. **Ouvrez** : `backend/.env`
2. **Ajoutez** les variables SMTP :

#### Pour Gmail :

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=votre-email@gmail.com
SMTP_PASS=votre-mot-de-passe-application
SMTP_SECURE=false
SMTP_FROM_NAME=AGROCI RH
SMTP_FROM_EMAIL=rh@agroci.com
FRONTEND_URL=http://localhost:3000
```

**Important pour Gmail :**
- Activez l'authentification à 2 facteurs
- Créez un mot de passe d'application : https://myaccount.google.com/apppasswords
- Utilisez ce mot de passe dans `SMTP_PASS`

3. **Redémarrez** le serveur backend (Ctrl+C puis `npm run dev`)

**Pour plus de détails**, consultez : `backend/EMAIL_CONFIGURATION.md`

---

## 🔧 En Cas de Problème

### ❌ Erreur : `Cannot read properties of undefined (reading 'findUnique')`

**Solution :**

```powershell
# 1. Arrêtez le backend (Ctrl+C)

# 2. Dans le terminal backend, exécutez :
cd backend
npm install nodemailer @types/nodemailer
npx prisma generate
npm run dev
```

### ❌ Le backend ne démarre pas

**Vérifiez :**

1. **PostgreSQL est démarré** :
   - Vérifiez que votre base de données PostgreSQL tourne
   - Vérifiez la variable `DATABASE_URL` dans `backend/.env`

2. **Le port 5000 n'est pas utilisé** :
   ```powershell
   netstat -ano | findstr :5000
   ```
   Si un processus l'utilise, tuez-le ou changez le port dans `.env`

3. **Les migrations sont appliquées** :
   ```powershell
   cd backend
   npx prisma migrate dev
   ```

### ❌ Le frontend ne se connecte pas au backend

**Vérifiez :**

1. Le backend tourne sur **http://localhost:5000**
2. La variable `VITE_API_URL` dans `frontend/.env` :
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```

### 📚 Plus de Solutions

Consultez : **`TROUBLESHOOTING.md`** pour une liste complète des erreurs courantes et leurs solutions.

---

## 📋 Checklist de Vérification

Avant de démarrer, assurez-vous que :

- [ ] ✅ PostgreSQL est installé et démarré
- [ ] ✅ Node.js (>= 18.x) est installé
- [ ] ✅ Les dépendances sont installées (`npm install` dans backend/ et frontend/)
- [ ] ✅ Le fichier `backend/.env` existe avec `DATABASE_URL` correcte
- [ ] ✅ Le fichier `frontend/.env` existe avec `VITE_API_URL` correcte
- [ ] ✅ Les migrations Prisma sont appliquées (`npx prisma migrate dev`)

---

## 📊 Architecture de l'Application

```
┌─────────────────────────────────────────────────────────────┐
│                     FRONTEND (Port 3000)                    │
│  React + TypeScript + Tailwind CSS + React Router          │
│  - Pages publiques : /login, /register                     │
│  - Pages protégées : /dashboard, /hr/registration-requests │
└──────────────────┬──────────────────────────────────────────┘
                   │ HTTP Requests (Axios)
                   ▼
┌─────────────────────────────────────────────────────────────┐
│                     BACKEND (Port 5000)                     │
│  Node.js + Express + TypeScript + Prisma                   │
│  - API REST : /api/registration/*                          │
│  - Services : registration.service, email.service          │
│  - Middlewares : auth, validation                          │
└──────────────────┬──────────────────────────────────────────┘
                   │ Prisma ORM
                   ▼
┌─────────────────────────────────────────────────────────────┐
│                PostgreSQL Database (Port 5432)              │
│  Tables : User, RegistrationRequest, Role, Position, etc.  │
└─────────────────────────────────────────────────────────────┘
```

---

## 🎯 Fonctionnalités Principales

### ✅ Pour les Utilisateurs (Public)
- 📝 Formulaire d'inscription en ligne
- 📧 Notification par email après traitement
- 🔐 Accès au compte après approbation
- 📋 Complétion du profil à la première connexion

### ✅ Pour les RH / Admin
- 📊 Dashboard avec statistiques
- 📋 Liste des demandes (en attente, approuvées, rejetées)
- ✅ Validation/rejet avec formulaire complet
- 📧 Envoi automatique d'emails
- 🔔 Notifications temps réel
- 👤 Attribution de rôles, positions, hiérarchie
- 🔑 Génération de mots de passe temporaires

### ✅ Pour les Employés
- 👤 Profil personnel
- 📅 Demandes d'absence/congé
- 📊 Suivi des congés restants
- 🔔 Notifications
- ⭐ Évaluations

---

## 🆘 Support

### Documentation Complète

| Document | Description |
|----------|-------------|
| **START_APPLICATION.md** | Ce fichier - Démarrage rapide |
| **IMPLEMENTATION_COMPLETE.md** | Résumé de l'implémentation |
| **TROUBLESHOOTING.md** | Solutions aux problèmes courants |
| **EMAIL_CONFIGURATION.md** | Configuration SMTP détaillée |
| **IMPLEMENTATION_SELF_REGISTRATION.md** | Guide technique complet |

### Logs et Débogage

**Backend :** Les erreurs sont affichées dans le terminal du backend  
**Frontend :** Ouvrez la console du navigateur (F12)  
**Base de données :** Utilisez `npx prisma studio` pour voir les données

---

## 🎉 Félicitations !

Si vous avez suivi toutes les étapes, votre application **AGROCI RH** est maintenant **opérationnelle** avec le système d'auto-inscription !

**Profitez-en ! 🚀**

---

*Dernière mise à jour : ${new Date().toLocaleDateString('fr-FR')}*






