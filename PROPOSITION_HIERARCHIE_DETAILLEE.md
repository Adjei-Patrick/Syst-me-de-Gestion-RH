# 🏗️ PROPOSITION : Restructuration de la Hiérarchie

## 📊 ANALYSE DE LA SITUATION ACTUELLE

### Structure existante dans le schéma
```prisma
model Position {
  nomPoste          String
  departement       String      // Ex: "Direction Commerciale"
  service           String?     // Ex: "Service Marketing"
  niveauHierarchique Int        // 1-10
}

model Hierarchy {
  employeId             String
  superieurDirectId     String   // Manager direct
  directeurDepartementId String   // Directeur
}
```

### Workflow d'approbation actuel
```
Employé → Supérieur Direct (Niveau 1) → Directeur Département (Niveau 2) → RH (Niveau 3) → APPROUVÉ
```

---

## 🎯 PROPOSITION : Nouvelle Structure

### Option 1 : Structure hiérarchique enrichie (RECOMMANDÉE)

**Avantages** :
- ✅ Utilise les champs existants (`departement`, `service`)
- ✅ Pas de migration de données complexe
- ✅ Ajoute seulement un `responsableServiceId`

**Modifications** :
```prisma
model Hierarchy {
  id                    String    @id @default(uuid())
  employeId             String
  employe               User      @relation("Employee", fields: [employeId], references: [id])
  
  // NOUVEAU : Responsable de service
  responsableServiceId  String?
  responsableService    User?     @relation("ServiceManager", fields: [responsableServiceId], references: [id])
  
  // CONSERVÉ : Supérieur hiérarchique (peut être le même que responsableService)
  superieurDirectId     String
  superieurDirect       User      @relation("DirectManager", fields: [superieurDirectId], references: [id])
  
  // CONSERVÉ : Directeur de département
  directeurDepartementId String
  directeurDepartement  User      @relation("DepartmentDirector", fields: [directeurDepartementId], references: [id])
  
  dateDebut             DateTime
  dateFin               DateTime?
  estActuel             Boolean   @default(true)
  
  createdAt             DateTime  @default(now())
  updatedAt             DateTime  @updatedAt

  @@index([employeId, estActuel])
  @@map("hierarchies")
}
```

**Workflow d'approbation** :
```
Employé 
  ↓
Responsable de Service (Niveau 1)
  ↓
Chef de Direction (Niveau 2)
  ↓
RH (Niveau 3) → APPROUVÉ ✅
```

**Logique d'implémentation** :
1. Si `responsableServiceId` existe → Niveau 1
2. Sinon, utiliser `superieurDirectId` → Niveau 1
3. `directeurDepartementId` → Niveau 2
4. RH → Niveau 3 (validation finale)

---

### Option 2 : Structure organisationnelle complète (PLUS COMPLEXE)

**Avantages** :
- ✅ Modèle très structuré et évolutif
- ✅ Gestion centralisée des unités organisationnelles

**Inconvénients** :
- ❌ Migration de données complexe
- ❌ Beaucoup de modifications dans le code existant
- ❌ Nécessite de retester tout le système

**Modifications** :
```prisma
model OrganizationalUnit {
  id                String    @id @default(uuid())
  nom               String
  type              UnitType  // DIRECTION, SERVICE, DEPARTEMENT
  parentId          String?
  parent            OrganizationalUnit? @relation("UnitHierarchy", fields: [parentId], references: [id])
  children          OrganizationalUnit[] @relation("UnitHierarchy")
  
  responsableId     String?
  responsable       User?     @relation("UnitManager", fields: [responsableId], references: [id])
  
  positions         Position[]
  createdAt         DateTime  @default(now())
  updatedAt         DateTime  @updatedAt
  
  @@map("organizational_units")
}

enum UnitType {
  DIRECTION
  SERVICE
  DEPARTEMENT
}

model Position {
  id                String    @id @default(uuid())
  nomPoste          String
  description       String?
  unitId            String
  unit              OrganizationalUnit @relation(fields: [unitId], references: [id])
  niveauHierarchique Int
  
  userPositions     UserPosition[]
  createdAt         DateTime  @default(now())
  updatedAt         DateTime  @updatedAt

  @@map("positions")
}
```

---

## 🚀 RECOMMANDATION : Option 1

L'**Option 1** est **fortement recommandée** car :

1. ✅ **Moins de risques** : Modifications minimales du schéma
2. ✅ **Rétrocompatible** : Les données existantes restent valides
3. ✅ **Implémentation rapide** : 2-3 heures vs 1-2 jours
4. ✅ **Testable progressivement** : Peut être activé graduellement

---

## 📋 PLAN D'IMPLÉMENTATION (Option 1)

### Étape 1 : Modification du schéma Prisma
```prisma
model User {
  // ... existing fields ...
  hierarchieResponsable Hierarchy[] @relation("ServiceManager")
}

model Hierarchy {
  // Ajouter responsableServiceId
  responsableServiceId  String?
  responsableService    User? @relation("ServiceManager", fields: [responsableServiceId], references: [id])
}
```

### Étape 2 : Créer la migration
```bash
cd backend
npx prisma migrate dev --name add-service-manager
```

### Étape 3 : Modifier le service absence
```typescript
// backend/src/services/absence.service.ts
private async createValidationLevels(requestId: string, hierarchy: any) {
  const validations = [];
  
  // Niveau 1 : Responsable de service (si existe) ou Supérieur direct
  const level1ValidatorId = hierarchy.responsableServiceId || hierarchy.superieurDirectId;
  validations.push({
    demandeId: requestId,
    validateurId: level1ValidatorId,
    niveauValidation: 1,
    roleValidateur: hierarchy.responsableServiceId ? 'RESPONSABLE_SERVICE' : 'SUPERIEUR_HIERARCHIQUE',
    statut: 'EN_ATTENTE',
    ordreValidation: 1,
  });

  // Niveau 2 : Directeur de département
  validations.push({
    demandeId: requestId,
    validateurId: hierarchy.directeurDepartementId,
    niveauValidation: 2,
    roleValidateur: 'DIRECTEUR_DEPARTEMENT',
    statut: 'EN_ATTENTE',
    ordreValidation: 2,
  });

  // Niveau 3 : RH (tous les utilisateurs avec rôle RH)
  const rhUsers = await prisma.user.findMany({
    where: {
      roles: {
        some: {
          role: { nom: 'RH' },
          estActif: true,
        },
      },
      statutCompte: 'ACTIF',
    },
  });

  for (const rh of rhUsers) {
    validations.push({
      demandeId: requestId,
      validateurId: rh.id,
      niveauValidation: 3,
      roleValidateur: 'RH',
      statut: 'EN_ATTENTE',
      ordreValidation: 3,
    });
  }

  await prisma.requestValidation.createMany({ data: validations });
}
```

### Étape 4 : Modifier le formulaire de création d'utilisateur (frontend)
Ajouter un champ optionnel `responsableServiceId` dans `CreateUser.tsx`.

### Étape 5 : Tests
1. Créer un utilisateur avec un responsable de service
2. Soumettre une demande d'absence
3. Vérifier que le workflow passe par les 3 niveaux
4. Vérifier que le statut global passe à `APPROUVEE` uniquement après validation RH

---

## ⏱️ ESTIMATION

### Option 1 (Recommandée)
- **Temps** : 2-3 heures
- **Risque** : Faible
- **Tests** : 1 heure

### Option 2 (Complexe)
- **Temps** : 1-2 jours
- **Risque** : Élevé
- **Tests** : 4-5 heures
- **Migration données** : 2-3 heures

---

## ⚠️ POINTS D'ATTENTION

1. **Données existantes** :
   - Les hiérarchies sans `responsableServiceId` utiliseront automatiquement `superieurDirectId`
   - Pas de migration de données nécessaire

2. **Rôles** :
   - Ajouter un nouveau rôle `RESPONSABLE_SERVICE` (optionnel)
   - Ou utiliser le rôle `MANAGER` existant

3. **Interface RH** :
   - Ajouter un champ dans le formulaire de création/modification d'utilisateur
   - Permettre de définir le responsable de service

4. **Rapports** :
   - Adapter les statistiques pour afficher par Service et Direction

---

## ✅ DÉCISION

**Quelle option préférez-vous ?**

1. **Option 1** : Ajout simple de `responsableServiceId` (2-3h)
2. **Option 2** : Refonte complète avec `OrganizationalUnit` (1-2 jours)
3. **Reporter** : Conserver la structure actuelle et implémenter plus tard

---

**Date** : 2025-10-31
**Statut** : EN ATTENTE DE DÉCISION

