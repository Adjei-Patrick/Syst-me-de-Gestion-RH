# 🚀 Comment Lancer le Projet AGROCI RH

## Installation Automatique (Recommandé)

### Option 1 : Script PowerShell Complet

Exécutez le script d'installation automatique qui fait TOUT :

```powershell
cd C:\Users\P.ADJEI\Documents\Perso\RH
.\setup.ps1
```

Ce script va :
- ✅ Vérifier les prérequis (Node.js, PostgreSQL)
- ✅ Installer toutes les dépendances (frontend + backend)
- ✅ Créer les fichiers `.env` configurés
- ✅ Créer les dossiers nécessaires
- ✅ Créer la base de données PostgreSQL
- ✅ Exécuter les migrations Prisma
- ✅ Copier le logo
- ✅ (Optionnel) Démarrer les serveurs automatiquement

### Option 2 : Script de Démarrage Rapide

Si l'installation est déjà faite, utilisez le script de démarrage :

```powershell
.\start.ps1
```

## Installation Manuelle

Si vous préférez faire étape par étape :

### 1. Frontend
```powershell
cd frontend
npm install
npm install tailwindcss-animate
copy .env.example .env
```

### 2. Backend
```powershell
cd backend
mkdir uploads
mkdir logs
copy .env.example .env
```

Éditez `backend/.env` avec vos valeurs (DATABASE_URL, SMTP, etc.)

### 3. Base de Données
```powershell
createdb agroci_rh
cd backend
npx prisma generate
npx prisma migrate dev --name init
```

### 4. Démarrage

**Terminal 1 - Backend :**
```powershell
cd backend
npm run dev
```

**Terminal 2 - Frontend :**
```powershell
cd frontend
npm run dev
```

## Accès à l'Application

- **Frontend** : http://localhost:3000
- **Backend API** : http://localhost:5000
- **API Health Check** : http://localhost:5000/api/health
- **Prisma Studio** : `npx prisma studio` (dans backend/)

## Compte de Test

Pour créer un premier utilisateur :

1. Ouvrir Prisma Studio : `cd backend && npx prisma studio`
2. Créer un utilisateur dans la table `User`
3. Créer un rôle `ADMIN` ou `RH` dans la table `Role`
4. Lier l'utilisateur au rôle dans `UserRole`

Ou utilisez la fonction d'inscription sur http://localhost:3000/login

## Problèmes Courants

### Port déjà utilisé
```powershell
# Changer le port dans backend/.env
PORT=5001

# Et dans frontend/.env
VITE_API_URL=http://localhost:5001/api
```

### Base de données inaccessible
Vérifiez que PostgreSQL est démarré :
```powershell
# Services Windows
services.msc
# Chercher "postgresql"
```

### Erreur Prisma
```powershell
cd backend
npx prisma generate
npx prisma migrate dev
```

## Commandes Utiles

### Backend
```powershell
npm run dev          # Développement avec hot-reload
npm run build        # Compiler TypeScript
npm start            # Production
npm run prisma:studio # Interface graphique DB
```

### Frontend
```powershell
npm run dev          # Développement avec hot-reload
npm run build        # Build production
npm run preview      # Preview build
```

## 🎉 C'est Prêt !

Une fois les serveurs démarrés, ouvrez http://localhost:3000 et commencez à utiliser AGROCI RH !







