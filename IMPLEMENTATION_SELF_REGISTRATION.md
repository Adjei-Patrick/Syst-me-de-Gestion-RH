# 🎯 IMPLÉMENTATION SELF-REGISTRATION

## ✅ CE QUI A ÉTÉ FAIT (COMPLÉTÉ)

### Backend ✅
1. **Schéma Prisma**
   - ✅ Modèle `RegistrationRequest` créé
   - ✅ Enum `StatutInscription` (EN_ATTENTE, EN_COURS_TRAITEMENT, APPROUVEE, REJETEE)
   - ✅ Relations ajoutées dans `User`
   - ✅ Catégorie `INSCRIPTION` ajoutée aux notifications

2. **Services Backend**
   - ✅ `backend/src/services/registration.service.ts` créé
     - createRegistration()
     - getAllRegistrations()
     - getRegistrationById()
     - validateRegistration()
     - deleteRegistration()
     - getRegistrationStats()

3. **Contrôleurs Backend**
   - ✅ `backend/src/controllers/registration.controller.ts` créé
     - Tous les endpoints CRUD

4. **Routes Backend**
   - ✅ `backend/src/routes/registration.routes.ts` créé
   - ✅ Intégré dans `backend/src/routes/index.ts`
   - Routes disponibles :
     - `POST /api/registration/register` (PUBLIC)
     - `GET /api/registration/requests` (RH/ADMIN)
     - `GET /api/registration/requests/stats` (RH/ADMIN)
     - `GET /api/registration/requests/:id` (RH/ADMIN)
     - `POST /api/registration/requests/:id/validate` (RH/ADMIN)
     - `DELETE /api/registration/requests/:id` (RH/ADMIN)

### Frontend ✅
1. **Dashboard RH**
   - ✅ Bouton "Créer Utilisateur" supprimé
   - ✅ Grille modifiée (4 → 3 colonnes)

2. **Service Frontend**
   - ✅ `frontend/src/services/registration.service.ts` créé

---

## 🔧 CE QUI RESTE À FAIRE

### 1. Migration Prisma
```powershell
cd backend
npx prisma migrate dev --name add-registration-requests
npx prisma generate
```

### 2. Redémarrer le backend
```powershell
# Dans la fenêtre du backend
Ctrl+C
npm run dev
```

### 3. Créer la page d'inscription publique

**Fichier :** `frontend/src/pages/Register.tsx`

**Contenu :** Formulaire d'inscription avec :
- Nom, Prénoms (obligatoires)
- Email (obligatoire, unique)
- Téléphone (optionnel)
- Date de naissance (optionnel)
- Genre (optionnel)
- Poste occupé (optionnel)
- Département souhaité (optionnel)
- Commentaires (optionnel)
- CV (optionnel, upload de fichier)
- Lettre de motivation (optionnel, upload)

**Actions :**
- Validation avec `zod`
- Soumission via `registrationService.createRegistration()`
- Message de succès + redirection vers page de confirmation

**Code exemple :**

```typescript
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import registrationService from '@/services/registration.service';

const registerSchema = z.object({
  nom: z.string().min(2, 'Le nom doit contenir au moins 2 caractères'),
  prenoms: z.string().min(2, 'Le prénom doit contenir au moins 2 caractères'),
  email: z.string().email('Email invalide'),
  telephone: z.string().optional(),
  dateNaissance: z.string().optional(),
  genre: z.enum(['HOMME', 'FEMME', 'AUTRE']).optional(),
  posteOccupe: z.string().optional(),
  departementSouhaite: z.string().optional(),
  commentairesDemandeur: z.string().optional(),
});

type RegisterForm = z.infer<typeof registerSchema>;

export default function Register() {
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors } } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  });

  const mutation = useMutation({
    mutationFn: (data: RegisterForm) => registrationService.createRegistration(data),
    onSuccess: () => {
      toast.success('Demande envoyée avec succès !');
      navigate('/register/success');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Erreur lors de l\'envoi');
    },
  });

  const onSubmit = (data: RegisterForm) => {
    mutation.mutate(data);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full bg-white rounded-xl shadow-xl p-8">
        {/* Logo AGROCI */}
        <div className="text-center mb-8">
          <img src="/AGROCI_LOGO.jpg" alt="AGROCI" className="h-20 mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-gray-900">Créer un compte</h1>
          <p className="text-gray-600 mt-2">
            Remplissez le formulaire ci-dessous pour soumettre votre demande d'inscription.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Informations personnelles */}
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Informations personnelles</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  Nom <span className="text-red-500">*</span>
                </label>
                <input
                  {...register('nom')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  placeholder="Votre nom"
                />
                {errors.nom && (
                  <p className="text-red-500 text-sm mt-1">{errors.nom.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Prénom(s) <span className="text-red-500">*</span>
                </label>
                <input
                  {...register('prenoms')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  placeholder="Votre prénom"
                />
                {errors.prenoms && (
                  <p className="text-red-500 text-sm mt-1">{errors.prenoms.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Email <span className="text-red-500">*</span>
                </label>
                <input
                  {...register('email')}
                  type="email"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  placeholder="votre.email@example.com"
                />
                {errors.email && (
                  <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Téléphone</label>
                <input
                  {...register('telephone')}
                  type="tel"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  placeholder="+225 XX XX XX XX XX"
                />
              </div>
            </div>

            {/* Plus de champs... */}
          </div>

          {/* Boutons */}
          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="flex-1 px-6 py-3 border border-gray-300 rounded-md"
            >
              Retour à la connexion
            </button>
            <button
              type="submit"
              disabled={mutation.isPending}
              className="flex-1 px-6 py-3 bg-green-600 text-white rounded-md hover:bg-green-700"
            >
              {mutation.isPending ? 'Envoi...' : 'Soumettre ma demande'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
```

### 4. Modifier la page de connexion

**Fichier :** `frontend/src/pages/Login.tsx`

**Modification :** Remplacer le lien "Contactez le service RH" par "Créez un compte"

```typescript
// Chercher :
<p className="text-center text-sm text-gray-600">
  Nouveau chez AGROCI? <a href="#" className="text-green-600 hover:text-green-700">Contactez le service RH</a>
</p>

// Remplacer par :
<p className="text-center text-sm text-gray-600">
  Nouveau chez AGROCI?{' '}
  <Link to="/register" className="text-green-600 hover:text-green-700 font-semibold">
    Créez un compte
  </Link>
</p>
```

### 5. Créer une page de succès

**Fichier :** `frontend/src/pages/RegisterSuccess.tsx`

```typescript
import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle } from 'lucide-react';

export default function RegisterSuccess() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-xl shadow-xl p-8 text-center">
        <CheckCircle className="h-20 w-20 text-green-600 mx-auto mb-4" />
        <h1 className="text-2xl font-bold text-gray-900 mb-4">
          Demande envoyée avec succès !
        </h1>
        <p className="text-gray-600 mb-6">
          Votre demande d'inscription a été transmise au service RH.
          Vous recevrez un email de confirmation une fois votre demande traitée.
        </p>
        <Link
          to="/login"
          className="inline-block px-6 py-3 bg-green-600 text-white rounded-md hover:bg-green-700"
        >
          Retour à la connexion
        </Link>
      </div>
    </div>
  );
}
```

### 6. Créer la page RH de gestion des demandes

**Fichier :** `frontend/src/pages/RegistrationRequests.tsx`

**Contenu :**
- Liste des demandes d'inscription avec filtres (EN_ATTENTE, APPROUVEE, REJETEE)
- Statistiques (nombre de demandes par statut)
- Action "Valider" qui ouvre un modal avec :
  - Champs RH : Matricule, Rôle, Position, Hiérarchie
  - Mot de passe temporaire (généré ou manuel)
  - Commentaires RH
  - Boutons "Approuver" et "Rejeter"

**Code exemple :**

```typescript
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import MainLayout from '@/components/layout/MainLayout';
import registrationService from '@/services/registration.service';
import userService from '@/services/user.service';

export default function RegistrationRequests() {
  const [filter, setFilter] = useState<string>('EN_ATTENTE');
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: requests = [], isLoading } = useQuery({
    queryKey: ['registration-requests', filter],
    queryFn: () => registrationService.getAllRegistrations({ statut: filter }),
  });

  const { data: stats } = useQuery({
    queryKey: ['registration-stats'],
    queryFn: () => registrationService.getRegistrationStats(),
  });

  const { data: roles = [] } = useQuery({
    queryKey: ['roles'],
    queryFn: () => userService.getRoles(),
  });

  const { data: positions = [] } = useQuery({
    queryKey: ['positions'],
    queryFn: () => userService.getPositions(),
  });

  const { data: managers = [] } = useQuery({
    queryKey: ['managers'],
    queryFn: () => userService.getManagers(),
  });

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Demandes d'inscription</h1>
        </div>

        {/* Statistiques */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-yellow-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">En attente</p>
            <p className="text-2xl font-bold text-yellow-600">{stats?.enAttente || 0}</p>
          </div>
          <div className="bg-green-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">Approuvées</p>
            <p className="text-2xl font-bold text-green-600">{stats?.approuvees || 0}</p>
          </div>
          <div className="bg-red-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">Rejetées</p>
            <p className="text-2xl font-bold text-red-600">{stats?.rejetees || 0}</p>
          </div>
          <div className="bg-blue-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">Total</p>
            <p className="text-2xl font-bold text-blue-600">{stats?.total || 0}</p>
          </div>
        </div>

        {/* Filtres */}
        <div className="flex gap-2">
          {['EN_ATTENTE', 'APPROUVEE', 'REJETEE'].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-md ${
                filter === status
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {status.replace('_', ' ')}
            </button>
          ))}
        </div>

        {/* Liste des demandes */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          {/* ... Table avec les demandes ... */}
        </div>
      </div>
    </MainLayout>
  );
}
```

### 7. Ajouter les routes dans App.tsx

**Fichier :** `frontend/src/App.tsx`

```typescript
// Ajouter ces imports
import Register from './pages/Register';
import RegisterSuccess from './pages/RegisterSuccess';
import RegistrationRequests from './pages/RegistrationRequests';

// Ajouter ces routes dans <Routes>
<Route path="/register" element={<Register />} />
<Route path="/register/success" element={<RegisterSuccess />} />

// Route protégée RH/ADMIN
<Route
  path="/hr/registration-requests"
  element={
    <ProtectedRoute allowedRoles={['RH', 'ADMIN']}>
      <RegistrationRequests />
    </ProtectedRoute>
  }
/>
```

### 8. Ajouter un lien dans le dashboard RH

**Fichier :** `frontend/src/pages/HRDashboard.tsx`

Ajouter une carte "Demandes d'inscription" dans la section "Actions rapides" :

```typescript
<Card 
  className="hover:shadow-md transition-shadow cursor-pointer"
  onClick={() => navigate('/hr/registration-requests')}
>
  <CardContent className="pt-6">
    <div className="flex items-center gap-3">
      <div className="p-3 bg-purple-100 rounded-lg">
        <UserPlus className="h-6 w-6 text-purple-600" />
      </div>
      <div>
        <p className="font-semibold">Demandes d'inscription</p>
        <p className="text-sm text-gray-500">
          {stats?.enAttente || 0} en attente
        </p>
      </div>
    </div>
  </CardContent>
</Card>
```

### 9. Configuration email (optionnel)

**Fichier :** `backend/src/services/email.service.ts`

Créer un service pour envoyer des emails avec Nodemailer ou un service tiers (SendGrid, Mailgun, etc.).

```typescript
import nodemailer from 'nodemailer';

class EmailService {
  private transporter;

  constructor() {
    this.transporter = nodemailer.createTransporter({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  async sendWelcomeEmail(email: string, password: string, matricule: string) {
    await this.transporter.sendMail({
      from: process.env.SMTP_FROM,
      to: email,
      subject: 'Bienvenue sur AGROCI RH',
      html: `
        <h1>Bienvenue sur AGROCI RH</h1>
        <p>Votre demande d'inscription a été approuvée.</p>
        <p><strong>Vos identifiants :</strong></p>
        <ul>
          <li>Email/Matricule : ${matricule}</li>
          <li>Mot de passe temporaire : ${password}</li>
        </ul>
        <p>Connectez-vous sur : ${process.env.FRONTEND_URL}/login</p>
        <p>Vous devrez compléter votre profil à la première connexion.</p>
      `,
    });
  }
}

export default new EmailService();
```

Décommenter la ligne dans `registration.service.ts` :

```typescript
// Ligne 302
await emailService.sendWelcomeEmail(newUser.email, data.motDePasse!, data.matriculeAttribue!);
```

---

## 📊 WORKFLOW COMPLET

```
1. UTILISATEUR EXTERNE
   ↓
   Visite /register
   ↓
   Remplit le formulaire
   ↓
   Soumet la demande (POST /api/registration/register)
   ↓
   Demande créée (statut: EN_ATTENTE)
   ↓
   Notification envoyée aux RH

2. RH/ADMIN
   ↓
   Reçoit notification
   ↓
   Visite /hr/registration-requests
   ↓
   Voit la demande en attente
   ↓
   Clique sur "Valider"
   ↓
   Remplit : Matricule, Rôle, Position, Hiérarchie, Mot de passe
   ↓
   Clique "Approuver" ou "Rejeter"
   ↓
   Si APPROUVEE :
     - Compte créé automatiquement
     - Rôle attribué
     - Position attribuée
     - Hiérarchie créée
     - Solde de congés créé
     - Email de bienvenue envoyé
   ↓
   Si REJETEE :
     - Demande marquée REJETEE
     - Email de refus envoyé (optionnel)

3. NOUVEL EMPLOYÉ
   ↓
   Reçoit email de bienvenue
   ↓
   Se connecte avec matricule/mot de passe
   ↓
   Complète son profil (première connexion)
   ↓
   Accède à l'application
```

---

## 🧪 TESTS À EFFECTUER

### Test 1 : Inscription utilisateur
1. Allez sur http://localhost:3000/register
2. Remplissez le formulaire
3. Soumettez
4. Vérifiez le message de succès
5. Vérifiez la redirection vers /register/success

### Test 2 : Notification RH
1. Connectez-vous en tant que RH
2. Vérifiez la cloche de notifications
3. Devrait afficher "Nouvelle demande d'inscription"

### Test 3 : Validation RH
1. Allez sur /hr/registration-requests
2. Vérifiez la liste des demandes
3. Cliquez sur "Valider"
4. Remplissez les champs
5. Approuvez la demande
6. Vérifiez que le compte est créé

### Test 4 : Connexion nouvel employé
1. Déconnectez-vous
2. Connectez-vous avec le matricule/mot de passe
3. Vérifiez la redirection vers le formulaire de complétion de profil
4. Complétez le profil
5. Vérifiez l'accès au dashboard

---

## 📄 FICHIERS CRÉÉS

### Backend ✅
- ✅ `backend/prisma/schema.prisma` (modifié)
- ✅ `backend/src/services/registration.service.ts`
- ✅ `backend/src/controllers/registration.controller.ts`
- ✅ `backend/src/routes/registration.routes.ts`
- ✅ `backend/src/routes/index.ts` (modifié)

### Frontend ✅ (Partiellement)
- ✅ `frontend/src/services/registration.service.ts`
- ✅ `frontend/src/pages/HRDashboard.tsx` (modifié - bouton supprimé)
- ⏳ `frontend/src/pages/Register.tsx` (À créer)
- ⏳ `frontend/src/pages/RegisterSuccess.tsx` (À créer)
- ⏳ `frontend/src/pages/RegistrationRequests.tsx` (À créer)
- ⏳ `frontend/src/pages/Login.tsx` (À modifier)
- ⏳ `frontend/src/App.tsx` (À modifier)

---

## ⚠️ POINTS IMPORTANTS

1. **Migration Prisma obligatoire**
   ```
   cd backend
   npx prisma migrate dev --name add-registration-requests
   npx prisma generate
   ```

2. **Redémarrage backend obligatoire**

3. **Le mot de passe temporaire**
   - Peut être généré automatiquement
   - Ou saisi par le RH
   - DOIT être envoyé par email à l'employé

4. **Email de bienvenue**
   - Nécessite configuration SMTP
   - Variables d'environnement à ajouter dans `.env`

5. **Notifications**
   - Déjà implémenté dans le service
   - Les RH reçoivent notification pour chaque nouvelle demande

---

## 🎯 PROCHAINES ÉTAPES IMMÉDIATES

1. ✅ Exécuter la migration Prisma
2. ✅ Redémarrer le backend
3. ⏳ Créer les pages frontend manquantes
4. ⏳ Tester le workflow complet
5. ⏳ Configurer l'envoi d'emails

**Documenté par :** Assistant AI  
**Date :** 3 novembre 2025  
**Status :** Backend 100% - Frontend 40%






