# 🚀 GUIDE RAPIDE - Redémarrage du projet

## 🎯 PROBLÈME ACTUEL
Les dropdowns (Rôle, Position, Hiérarchie) sont vides sur la page de création d'utilisateur.

---

## ✅ SOLUTION EN 3 ÉTAPES SIMPLES

### Option A : Script Automatique (RECOMMANDÉ)

1. **Ouvrez PowerShell** dans le répertoire du projet
2. **Exécutez** :
   ```powershell
   .\REDEMARRAGE_COMPLET.ps1
   ```
3. **Attendez** que les 2 fenêtres s'ouvrent (backend + frontend)
4. **Rechargez** la page dans votre navigateur

---

### Option B : Commandes Manuelles

#### 1️⃣ Arrêtez tout (dans PowerShell)
```powershell
Get-Process | Where-Object { $_.ProcessName -like "*node*" } | Stop-Process -Force
```

#### 2️⃣ Migration Prisma
```powershell
cd backend
npx prisma migrate dev --name add-service-manager-hierarchy
npx prisma generate
```

#### 3️⃣ Redémarrez le backend
```powershell
cd backend
npm run dev
```
*(Laissez cette fenêtre ouverte)*

#### 4️⃣ Redémarrez le frontend (nouveau terminal)
```powershell
cd frontend
npm run dev
```
*(Laissez cette fenêtre ouverte)*

#### 5️⃣ Testez
- Backend : http://localhost:5000/api/users/roles
- Frontend : http://localhost:3000
- Rechargez la page `/hr/create-user`

---

## 🔍 VÉRIFICATIONS

### ✅ Le backend fonctionne si :
1. Vous voyez dans le terminal : `Server running on port 5000`
2. L'URL http://localhost:5000/api/users/roles retourne des données JSON

### ✅ Le frontend fonctionne si :
1. Vous voyez dans le terminal : `Local: http://localhost:3000`
2. La page s'ouvre dans le navigateur

### ✅ Les dropdowns fonctionnent si :
1. Le message d'avertissement jaune **disparaît**
2. Les dropdowns affichent des options (EMPLOYE, MANAGER, etc.)

---

## ⚠️ SI ÇA NE FONCTIONNE TOUJOURS PAS

### 1. Vérifiez les logs du backend
Recherchez dans la fenêtre du backend :
- ❌ Erreurs rouges
- ❌ `Cannot find module`
- ❌ `Migration failed`

### 2. Vérifiez la console du navigateur (F12)
Recherchez :
- ❌ `404 Not Found`
- ❌ `ERR_CONNECTION_REFUSED`
- ❌ Erreurs en rouge

### 3. Vérifiez la base de données
```powershell
cd backend
npx prisma studio
```
- Ouvrez l'interface : http://localhost:5555
- Vérifiez que les tables `Role`, `Position`, `User` existent
- Vérifiez que la table `Hierarchy` a le champ `responsableServiceId`

---

## 📋 CHECKLIST DE DÉPANNAGE

- [ ] Backend démarré sans erreur
- [ ] Frontend démarré sans erreur
- [ ] Migration Prisma exécutée (`responsableServiceId` existe)
- [ ] Client Prisma généré
- [ ] Table `Role` contient des données
- [ ] Table `Position` contient des données
- [ ] Table `User` contient au moins 1 utilisateur
- [ ] Message d'avertissement jaune a disparu
- [ ] Dropdowns affichent des options

---

## 🆘 BESOIN D'AIDE ?

### Si les dropdowns sont toujours vides après redémarrage :

1. **Prenez une capture d'écran** de :
   - La console du navigateur (F12)
   - La fenêtre du backend
   - La page avec l'erreur

2. **Copiez les erreurs** affichées en rouge

3. **Vérifiez** que ces fichiers existent :
   - `backend/src/routes/user.routes.ts` (doit contenir `/roles`, `/positions`, `/managers`)
   - `backend/src/controllers/user.controller.ts` (doit contenir `getRoles`, `getPositions`, `getManagers`)
   - `backend/src/services/user.service.ts` (doit contenir les 3 méthodes)

---

**Date** : 2025-10-31  
**Version** : 1.0

