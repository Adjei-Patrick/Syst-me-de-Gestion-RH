# Système de Gestion du Personnel - AGROCI

## 📋 Description
Application web de gestion des ressources humaines pour AGROCI, permettant la gestion des absences/congés avec workflow de validation multi-niveaux et système d'évaluation du personnel.

## 🏗️ Architecture

### Frontend
- **Framework**: React 18 + TypeScript
- **UI Library**: Shadcn/UI + Tailwind CSS
- **State Management**: React Query + Context API
- **Routing**: React Router v6
- **Form Management**: React Hook Form + Zod
- **Notifications**: React Hot Toast + Socket.io Client

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express.js + TypeScript
- **ORM**: Prisma
- **Base de données**: PostgreSQL 14+
- **Authentication**: LDAP (passport-ldapauth) + JWT
- **Email**: Nodemailer
- **Real-time**: Socket.io
- **Validation**: Zod

## 🚀 Installation

### Prérequis
- Node.js 18+
- PostgreSQL 14+
- Git

### Backend
```bash
cd backend
npm install
cp .env.example .env
# Configurer les variables d'environnement
npx prisma migrate dev
npx prisma generate
npm run dev
```

### Frontend
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

## 🎨 Thème AGROCI
- **Couleur principale**: #4CAF50 (Vert)
- **Couleur secondaire**: #1E3A5F (Bleu foncé)
- **Accent**: #FFA726 (Orange)

## 👥 Rôles et Permissions

### Employé
- Soumettre demandes d'absence/congé
- Compléter son profil
- Consulter son historique
- Répondre aux évaluations

### Manager (Supérieur hiérarchique)
- Approuver/rejeter demandes (Niveau 1)
- Consulter l'équipe
- Soumettre évaluations

### Directeur de Département
- Approuver/rejeter demandes (Niveau 2)
- Vue département
- Rapports départementaux

### RH
- Validation finale (Niveau 3)
- Gestion complète
- Statistiques globales
- Campagnes d'évaluation

### Admin
- Gestion système
- Gestion utilisateurs
- Configuration

## 📊 Workflow de Validation

```
Employé → Supérieur hiérarchique → Directeur département → RH → Approuvé
```

Chaque niveau peut:
- ✅ Approuver (passe au niveau suivant)
- ❌ Rejeter (retourne à l'employé avec commentaires)
- 📝 Demander modifications

## 📧 Notifications

- Email automatique à chaque changement de statut
- Notifications in-app en temps réel
- Rappels automatiques après 48h

## 🔒 Sécurité

- Authentification LDAP/JWT
- RBAC (Role-Based Access Control)
- Validation des données (Zod)
- Protection CSRF
- Rate limiting
- HTTPS obligatoire en production
- Logs d'audit complets

## 📁 Structure du Projet

```
agroci-rh/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   └── server.ts
│   ├── prisma/
│   │   └── schema.prisma
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── contexts/
│   │   └── App.tsx
│   └── package.json
└── README.md
```

## 📦 Déploiement

```bash
# Build frontend
cd frontend && npm run build

# Build backend
cd backend && npm run build

# Start production
npm run start:prod
```

## 🧪 Tests

```bash
# Backend tests
cd backend && npm test

# Frontend tests
cd frontend && npm test
```

## 📝 Documentation

- [MCD/MLD](./docs/MCD_MLD.md)
- [API Documentation](./docs/API.md)
- [Guide Utilisateur](./docs/USER_GUIDE.md)

## 👨‍💻 Développé par
Projet de fin d'études - AGROCI

## 📄 Licence
MIT


