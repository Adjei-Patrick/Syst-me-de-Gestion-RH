# Guide d'Installation - Système de Gestion RH AGROCI

## 📋 Prérequis

Avant de commencer, assurez-vous d'avoir installé :

- **Node.js** 18+ : [https://nodejs.org/](https://nodejs.org/)
- **PostgreSQL** 14+ : [https://www.postgresql.org/download/](https://www.postgresql.org/download/)
- **Git** : [https://git-scm.com/downloads](https://git-scm.com/downloads)
- Un éditeur de code (VS Code recommandé)

## 🚀 Installation

### 1. Configuration de la Base de Données

```bash
# Créer la base de données PostgreSQL
createdb agroci_rh

# Ou via psql
psql -U postgres
CREATE DATABASE agroci_rh;
\q
```

### 2. Installation du Backend

```bash
# Naviguer vers le dossier backend
cd backend

# Installer les dépendances
npm install

# Copier le fichier d'exemple d'environnement
copy .env.example .env  # Windows
# ou
cp .env.example .env    # Linux/Mac

# Éditer le fichier .env avec vos configurations
# Exemple:
# DATABASE_URL="postgresql://postgres:password@localhost:5432/agroci_rh"
# JWT_SECRET=votre_secret_jwt_super_securise
# SMTP_HOST=smtp.gmail.com
# SMTP_USER=votre_email@gmail.com
# SMTP_PASSWORD=votre_mot_de_passe_app

# Générer le client Prisma
npx prisma generate

# Exécuter les migrations
npx prisma migrate dev --name init

# Créer les dossiers nécessaires
mkdir uploads
mkdir logs

# Démarrer le serveur backend
npm run dev
```

Le serveur backend devrait maintenant tourner sur `http://localhost:5000`

### 3. Installation du Frontend

```bash
# Dans un nouveau terminal, naviguer vers le dossier frontend
cd frontend

# Installer les dépendances
npm install

# Installer tailwindcss-animate (dépendance manquante)
npm install tailwindcss-animate

# Copier le fichier d'environnement
copy .env.example .env  # Windows
# ou
cp .env.example .env    # Linux/Mac

# Le contenu du fichier .env devrait être:
# VITE_API_URL=http://localhost:5000/api
# VITE_SOCKET_URL=http://localhost:5000
# VITE_APP_NAME=AGROCI RH
# VITE_LDAP_ENABLED=true

# Démarrer le serveur frontend
npm run dev
```

Le frontend devrait maintenant être accessible sur `http://localhost:3000`

## 📧 Configuration Email (Gmail)

Pour activer les notifications email avec Gmail :

1. Activer l'authentification à 2 facteurs sur votre compte Gmail
2. Générer un "Mot de passe d'application" :
   - Accéder aux paramètres de sécurité Google
   - Sélectionner "Mots de passe d'application"
   - Générer un mot de passe pour "Mail"
   - Utiliser ce mot de passe dans `SMTP_PASSWORD`

## 🔐 Configuration LDAP/Active Directory (Optionnel)

Si vous utilisez Active Directory :

```env
LDAP_ENABLED=true
LDAP_URL=ldap://votre-serveur-ad.agroci.local:389
LDAP_BIND_DN=CN=ServiceAccount,OU=Service Accounts,DC=agroci,DC=local
LDAP_BIND_PASSWORD=mot_de_passe_service_account
LDAP_SEARCH_BASE=OU=Employees,DC=agroci,DC=local
LDAP_SEARCH_FILTER=(sAMAccountName={{username}})
```

## 👤 Compte de Test

Une fois le système démarré, vous pouvez créer un compte administrateur de test :

1. Aller sur `http://localhost:3000/login`
2. Utiliser la fonction d'inscription ou créer directement via Prisma Studio :

```bash
cd backend
npx prisma studio
```

3. Créer un utilisateur et lui attribuer le rôle "ADMIN" ou "RH"

## 🔍 Vérification de l'Installation

### Backend

```bash
# Vérifier que l'API répond
curl http://localhost:5000/api/health

# Devrait retourner:
# {
#   "success": true,
#   "message": "API AGROCI RH is running",
#   "timestamp": "...",
#   "uptime": ...
# }
```

### Base de Données

```bash
cd backend
npx prisma studio
```

Cela ouvrira une interface graphique pour visualiser votre base de données.

## 📱 Utilisation

### Fonctionnalités Principales

1. **Connexion**
   - Connexion normale (email + mot de passe)
   - Connexion Active Directory (si configuré)

2. **Première Connexion**
   - Compléter son profil (formulaire multi-étapes)
   - Ajouter contacts d'urgence
   - Télécharger documents

3. **Employé**
   - Consulter solde de congés
   - Soumettre demande d'absence
   - Suivre statut des demandes
   - Recevoir notifications

4. **Manager/Directeur**
   - Valider demandes (niveau 1 ou 2)
   - Voir équipe
   - Statistiques équipe

5. **RH/Admin**
   - Validation finale (niveau 3)
   - Vue globale employés
   - Statistiques complètes
   - Gestion campagnes d'évaluation

## 🛠️ Commandes Utiles

### Backend

```bash
# Développement
npm run dev

# Build
npm run build

# Démarrer en production
npm start

# Générer Prisma Client
npm run prisma:generate

# Créer migration
npm run prisma:migrate

# Prisma Studio
npm run prisma:studio

# Linter
npm run lint
```

### Frontend

```bash
# Développement
npm run dev

# Build
npm run build

# Preview production
npm run preview

# Linter
npm run lint
```

## 🐛 Dépannage

### Erreur de connexion à la base de données

```bash
# Vérifier que PostgreSQL est démarré
# Windows: Vérifier dans les Services
# Linux/Mac:
sudo systemctl status postgresql

# Vérifier la chaîne de connexion dans .env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/agroci_rh"
```

### Erreur Prisma

```bash
# Régénérer le client
cd backend
npx prisma generate

# Réinitialiser la base de données (ATTENTION: supprime les données!)
npx prisma migrate reset
```

### Port déjà utilisé

```bash
# Changer le port dans backend/.env
PORT=5001

# Changer dans frontend/.env
VITE_API_URL=http://localhost:5001/api
```

### Erreur de modules manquants

```bash
# Backend
cd backend
rm -rf node_modules package-lock.json
npm install

# Frontend
cd frontend
rm -rf node_modules package-lock.json
npm install
```

## 📚 Structure du Projet

```
agroci-rh/
├── backend/                 # API Node.js/Express
│   ├── src/
│   │   ├── config/         # Configuration (DB, JWT, LDAP, Email)
│   │   ├── middleware/     # Middleware (Auth, Validation, Error)
│   │   ├── services/       # Logique métier
│   │   ├── controllers/    # Contrôleurs API
│   │   ├── routes/         # Routes API
│   │   └── server.ts       # Point d'entrée
│   ├── prisma/
│   │   └── schema.prisma   # Schéma base de données
│   └── package.json
├── frontend/                # Application React
│   ├── src/
│   │   ├── components/     # Composants réutilisables
│   │   ├── pages/          # Pages de l'application
│   │   ├── services/       # Services API
│   │   ├── lib/            # Utilitaires
│   │   └── App.tsx
│   └── package.json
├── docs/                    # Documentation
│   └── MCD_MLD.md          # Modèle de données
└── README.md
```

## 🎨 Personnalisation

### Couleurs AGROCI

Les couleurs de la marque sont définies dans `frontend/tailwind.config.js` :

- **Primaire (Vert)** : `#4CAF50`
- **Secondaire (Bleu foncé)** : `#1E3A5F`
- **Accent (Orange)** : `#FFA726`

### Logo

Placez votre logo AGROCI dans `frontend/public/AGROCI_LOGO.jpg`

## 📞 Support

Pour toute question ou problème :
- Consulter la documentation dans `/docs`
- Vérifier les logs : `backend/logs/app.log`
- Consulter Prisma Studio pour les données

## 🔒 Sécurité

### En Production

1. Changer tous les secrets dans `.env`
2. Activer HTTPS
3. Configurer un reverse proxy (Nginx/Apache)
4. Activer les sauvegardes automatiques de la DB
5. Utiliser des variables d'environnement sécurisées
6. Activer les logs d'audit

## 📝 Workflow de Déploiement

```bash
# 1. Build backend
cd backend
npm run build

# 2. Build frontend
cd frontend
npm run build

# 3. Servir les fichiers statiques avec nginx ou autre
# Les fichiers seront dans frontend/dist/

# 4. Configurer PM2 pour le backend (recommandé)
npm install -g pm2
pm2 start dist/server.js --name agroci-rh-api
pm2 save
pm2 startup
```

## ✅ Checklist de Mise en Production

- [ ] Modifier tous les secrets (JWT, SMTP, etc.)
- [ ] Configurer HTTPS
- [ ] Configurer les sauvegardes DB
- [ ] Activer les logs en production
- [ ] Tester tous les emails
- [ ] Configurer le monitoring
- [ ] Créer les comptes admin/RH
- [ ] Importer les employés existants
- [ ] Configurer Active Directory
- [ ] Former les utilisateurs

## 🎓 Formation

Documentation utilisateur disponible dans `/docs/USER_GUIDE.md` (à créer selon besoin)

---

**Développé pour AGROCI** - Système de Gestion RH Moderne et Complet

