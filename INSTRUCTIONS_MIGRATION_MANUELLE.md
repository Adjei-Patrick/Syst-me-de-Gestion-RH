# 🔧 INSTRUCTIONS MIGRATION MANUELLE

## ❌ ERREUR ACTUELLE

```
Argument `employe` is missing.
```

**Cause :** Le schéma Prisma a `superieurDirectId` et `directeurDepartementId` comme **OBLIGATOIRES**, 
mais le code essaie de les créer avec des valeurs `undefined`.

---

## ✅ CORRECTIONS DÉJÀ APPLIQUÉES

### 1. Schéma Prisma (`backend/prisma/schema.prisma`)
```prisma
// ✅ AVANT (OBLIGATOIRE)
superieurDirectId     String
superieurDirect       User

directeurDepartementId String
directeurDepartement  User

// ✅ APRÈS (OPTIONNEL)
superieurDirectId     String?
superieurDirect       User?

directeurDepartementId String?
directeurDepartement  User?
```

### 2. Code Service (`backend/src/services/user.service.ts`)
```typescript
// ✅ Amélioration de la logique
if (data.responsableServiceId || data.superieurDirectId || data.directeurDepartementId) {
  await prisma.hierarchy.create({
    data: {
      employeId: user.id,
      responsableServiceId: data.responsableServiceId || null,
      superieurDirectId: data.superieurDirectId || null,
      directeurDepartementId: data.directeurDepartementId || null,
      dateDebut: new Date(),
      estActuel: true,
    },
  });
}
```

---

## 📋 ÉTAPES À SUIVRE MANUELLEMENT

### **Étape 1 : Ouvrir un nouveau PowerShell**
1. Appuyez sur `Windows + X`
2. Choisissez "Windows PowerShell" ou "Terminal"
3. Naviguez vers le dossier :
   ```powershell
   cd C:\Users\P.ADJEI\Documents\Perso\RH\backend
   ```

### **Étape 2 : Exécuter la migration Prisma**
```powershell
npx prisma migrate dev --name make-hierarchy-optional
```

**Si Prisma vous demande une confirmation, tapez `y` puis Entrée.**

Vous devriez voir :
```
✅ The following migration(s) have been created and applied:
   migrations/
     └─ 20251102xxxxxx_make_hierarchy_optional/
         └─ migration.sql
```

### **Étape 3 : Générer le client Prisma**
```powershell
npx prisma generate
```

Vous devriez voir :
```
✅ Generated Prisma Client
```

### **Étape 4 : Redémarrer le backend**

#### Option A : Si le backend tourne déjà
1. Trouvez la fenêtre PowerShell avec le backend
2. Appuyez sur `Ctrl+C` pour l'arrêter
3. Relancez :
   ```powershell
   npm run dev
   ```

#### Option B : Si le backend est arrêté
```powershell
cd C:\Users\P.ADJEI\Documents\Perso\RH\backend
npm run dev
```

Attendez de voir :
```
✅ Application démarrée sur http://localhost:5000
🔌 Socket.IO est prêt
```

---

## 🧪 TESTER LA CORRECTION

### 1. Rafraîchir la page
- Allez sur : http://localhost:3000/hr/create-user
- Appuyez sur `Ctrl+Shift+R`

### 2. Créer un utilisateur test
Remplissez le formulaire avec :
- **Matricule** : TEST001
- **Email** : test@agroci.com
- **Mot de passe** : Test123
- **Nom** : Test
- **Prénom** : Utilisateur
- **Rôle** : EMPLOYE
- **Position** : (Optionnel) Commercial - Direction Commerciale

### 3. Hiérarchie (TOUS OPTIONNELS MAINTENANT)
- **Responsable de Service** : (Optionnel) Sélectionnez un responsable
- **Supérieur Direct** : (Optionnel) Laissez vide
- **Directeur de Département** : (Optionnel) Laissez vide

### 4. Cliquez sur "Créer l'utilisateur"

**✅ Résultat attendu :**
```
✅ Utilisateur créé avec succès
```

---

## 🔍 EN CAS DE PROBLÈME

### Erreur : "Port 5000 already in use"
```powershell
# Trouver et arrêter le processus
netstat -ano | findstr :5000
# Notez le PID (dernier numéro)
taskkill /PID <PID> /F
# Relancez le backend
npm run dev
```

### Erreur : "Cannot find module @prisma/client"
```powershell
npm install
npx prisma generate
```

### La migration ne fonctionne pas
```powershell
# Reset complet (ATTENTION : supprime les données)
npx prisma migrate reset
# Puis reseeder
node SEED_SIMPLE.js
```

---

## 📊 RÉSUMÉ DES CHANGEMENTS

| Élément | Avant | Après | Impact |
|---------|-------|-------|--------|
| `superieurDirectId` | Obligatoire (String) | Optionnel (String?) | ✅ Peut être null |
| `directeurDepartementId` | Obligatoire (String) | Optionnel (String?) | ✅ Peut être null |
| Logique création | Uniquement si `superieurDirectId` OU `directeurDepartementId` | Si AU MOINS UN champ hiérarchique | ✅ Plus flexible |
| Valeurs par défaut | undefined (erreur) | null (valide) | ✅ Pas d'erreur Prisma |

---

## ✅ APRÈS CES ÉTAPES

Vous pourrez créer un utilisateur avec **n'importe quelle combinaison** de hiérarchie :
- ✅ Responsable uniquement
- ✅ Supérieur uniquement
- ✅ Directeur uniquement
- ✅ Responsable + Supérieur
- ✅ Tous les trois
- ✅ Aucun (pas de hiérarchie créée)

---

## 🆘 BESOIN D'AIDE ?

Si après ces étapes l'erreur persiste, envoyez-moi :
1. La sortie complète de `npx prisma migrate dev`
2. L'erreur dans la console du navigateur (F12)
3. L'erreur dans le terminal du backend

