# 🚀 NOUVELLES FONCTIONNALITÉS - En cours d'implémentation

## 📋 DEMANDES DU CLIENT

### 1️⃣ **Création d'utilisateur par RH/Admin**
✅ Backend : TERMINÉ
- Endpoint `POST /api/users/create`
- Service `createUser()` avec gestion complète :
  - Hash du mot de passe
  - Création du User
  - Attribution du rôle
  - Attribution de la position
  - Création de la hiérarchie
  - Création du solde de congés (21 jours par défaut)
  - Notification de bienvenue
  - `premiereConnexion = true` → L'utilisateur devra compléter son profil

✅ Endpoints supplémentaires :
- `GET /api/users/roles` - Liste des rôles
- `GET /api/users/positions` - Liste des positions
- `GET /api/users/managers` - Liste des managers/directeurs

🔄 Frontend : EN COURS
- Service créé avec méthodes `createUser()`, `getRoles()`, `getPositions()`, `getManagers()`
- Page de création à créer : `/hr/create-user`

---

### 2️⃣ **Validation RH obligatoire**
⏳ À IMPLÉMENTER

**Objectif** : Les demandes d'absence/congé ne doivent être considérées comme valides/approuvées qu'après validation des RH.

**Modifications nécessaires** :
1. Backend :
   - Modifier `absence.service.ts` : `validateRequest()`
   - Ajouter une vérification : Si `niveau === 3` (RH), alors `statutGlobal = 'APPROUVE'`
   - Sinon : `statutGlobal = 'EN_COURS'`

2. Frontend :
   - Afficher clairement le statut : "En attente RH" vs "Approuvé"
   - Badge de couleur différent selon le statut

---

### 3️⃣ **Notifications en temps réel**
⏳ À IMPLÉMENTER

**Objectif** : Chaque validation/action doit déclencher des notifications aux personnes concernées.

**Notifications à créer** :
1. **Nouvelle demande** :
   - → Supérieur direct
   - → RH

2. **Validation niveau 1** (Supérieur) :
   - → Directeur de département
   - → Employé (notification de progression)

3. **Validation niveau 2** (Directeur) :
   - → RH
   - → Employé (notification de progression)

4. **Validation niveau 3** (RH) :
   - → Employé (demande approuvée)
   - → Manager (pour information)

5. **Rejet** :
   - → Employé (avec motif)

**Modifications nécessaires** :
1. Backend :
   - `absence.service.ts` : Ajouter création de notifications dans `createAbsenceRequest()` et `validateRequest()`
   - `notification.service.ts` : Méthode `notifyAbsenceRequest()`, `notifyValidation()`, `notifyRejection()`
   - Socket.io : Émettre les événements en temps réel

2. Frontend :
   - Hook `useNotifications` : Déjà en place ✅
   - `NotificationBell` : Déjà en place ✅
   - S'assurer que les notifications s'affichent bien

---

### 4️⃣ **Restructuration de la hiérarchie**
⏳ À ANALYSER ET IMPLÉMENTER

**Structure actuelle** :
```
Employé
  ↓
Supérieur Direct (Manager)
  ↓
Directeur de Département
  ↓
RH
```

**Nouvelle structure demandée** :
```
Direction (exemple: Direction Commerciale, Direction Technique)
  ↓
Service (exemple: Service Marketing, Service Ventes)
  ↓
Responsable de Service (Manager)
  ↓
Équipe (Employés)
```

**Workflow d'approbation proposé** :
```
1. Employé soumet une demande
   ↓
2. Responsable de Service valide (niveau 1)
   ↓
3. Chef de Direction valide (niveau 2)
   ↓
4. RH valide (niveau 3) → DEMANDE APPROUVÉE
```

**Modifications nécessaires** :
1. **Base de données** :
   - Modifier `Position` :
     ```prisma
     model Position {
       id                String    @id @default(uuid())
       nomPoste          String
       description       String?
       direction         String    // Nouveau champ
       service           String    // Existe déjà
       niveauHierarchique Int
       // ...
     }
     ```
   
   - Modifier `Hierarchy` :
     ```prisma
     model Hierarchy {
       id                    String    @id @default(uuid())
       employeId             String
       employe               User      @relation("Employee", fields: [employeId], references: [id])
       
       responsableServiceId  String?   // Nouveau : Responsable du service
       responsableService    User?     @relation("ServiceManager", fields: [responsableServiceId], references: [id])
       
       chefDirectionId       String?   // Nouveau : Chef de direction
       chefDirection         User?     @relation("DirectionHead", fields: [chefDirectionId], references: [id])
       
       dateDebut             DateTime
       dateFin               DateTime?
       estActuel             Boolean   @default(true)
     }
     ```

2. **Service absence** :
   - Modifier `createValidationLevels()` :
     ```typescript
     // Niveau 1 : Responsable de Service
     if (hierarchy.responsableService) {
       validationLevels.push({
         validateurId: hierarchy.responsableService.id,
         niveau: 1,
         statut: 'EN_ATTENTE',
       });
     }
     
     // Niveau 2 : Chef de Direction
     if (hierarchy.chefDirection) {
       validationLevels.push({
         validateurId: hierarchy.chefDirection.id,
         niveau: 2,
         statut: 'EN_ATTENTE',
       });
     }
     
     // Niveau 3 : RH (tous)
     const rhUsers = await prisma.user.findMany({
       where: {
         roles: {
           some: {
             role: { nom: 'RH' },
             estActif: true,
           },
         },
       },
     });
     
     for (const rh of rhUsers) {
       validationLevels.push({
         validateurId: rh.id,
         niveau: 3,
         statut: 'EN_ATTENTE',
       });
     }
     ```

3. **Frontend** :
   - Formulaire de création d'utilisateur : Champs `direction` et `service`
   - Page de configuration de hiérarchie pour les RH

---

## 🔄 ÉTAT D'AVANCEMENT

| Fonctionnalité | Backend | Frontend | Statut |
|----------------|---------|----------|--------|
| Création d'utilisateur | ✅ | 🔄 | 70% |
| Validation RH obligatoire | ⏳ | ⏳ | 0% |
| Notifications temps réel | ⏳ | ✅* | 50% |
| Restructuration hiérarchie | ⏳ | ⏳ | 0% |

*Le système de notifications frontend existe, mais les notifications backend ne sont pas encore générées partout.

---

## 📁 FICHIERS MODIFIÉS (jusqu'à présent)

### Backend
- `backend/src/services/user.service.ts` (+ `createUser`, `getRoles`, `getPositions`, `getManagers`)
- `backend/src/controllers/user.controller.ts` (+ 4 nouveaux controllers)
- `backend/src/routes/user.routes.ts` (+ 4 nouvelles routes)

### Frontend
- `frontend/src/services/user.service.ts` (+ 4 nouvelles méthodes)

---

## 🚀 PROCHAINES ÉTAPES

1. ✅ Terminer la page frontend de création d'utilisateur
2. ⏳ Implémenter la validation RH obligatoire
3. ⏳ Implémenter les notifications pour toutes les actions
4. ⏳ Analyser et restructurer la hiérarchie
5. ⏳ Mettre à jour le workflow d'approbation
6. ⏳ Créer une migration Prisma pour la nouvelle structure
7. ⏳ Tester l'ensemble du workflow

---

**Date** : 2025-10-29
**Statut** : EN COURS (30% complété)

