# 🔧 GUIDE DE DÉPANNAGE COMPLET - DROPDOWNS VIDES

## 🎯 Problème : Les dropdowns (Rôle, Position, Hiérarchie) sont vides

---

## ✅ SOLUTION AUTOMATIQUE (RECOMMANDÉE)

### Exécutez ce script PowerShell :

```powershell
.\FIX_DEFINITIF_COMPLET.ps1
```

Ce script fait TOUT automatiquement :
- ✓ Arrête les processus Node.js
- ✓ Diagnostique la base de données
- ✓ Génère le client Prisma
- ✓ Applique les migrations
- ✓ Crée toutes les données
- ✓ Vérifie les routes
- ✓ Redémarre le backend

---

## 🔍 DIAGNOSTIC MANUEL (Si la solution automatique ne fonctionne pas)

### ÉTAPE 1 : Vérifier la base de données

```powershell
cd backend
node DIAGNOSTIC_COMPLET.js
```

**Résultats attendus :**
- ✅ Rôles : 5
- ✅ Positions : 11
- ✅ Utilisateurs : 5
- ✅ Hiérarchies : 5

**Si les compteurs sont à 0 :**
```powershell
node MIGRATION_COMPLETE.js
```

---

### ÉTAPE 2 : Vérifier l'authentification

**Les routes `/api/users/roles`, `/api/users/positions`, `/api/users/managers` sont PROTÉGÉES !**

Vous DEVEZ être connecté en tant que **RH** ou **ADMIN**.

#### Test de connexion :

1. **Connectez-vous avec un compte RH :**
   - Email : `rh@agroci.com`
   - Mot de passe : `Password123!`

2. **Ouvrez la console navigateur (F12)**

3. **Cherchez dans "Application" > "Local Storage" :**
   - Clé : `token`
   - Valeur : Un long texte (JWT)

**Si le token n'existe pas → Vous n'êtes PAS connecté !**

---

### ÉTAPE 3 : Tester les routes manuellement

#### A. Avec l'extension REST Client (VS Code) ou Postman

**1. Login d'abord :**
```http
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "rh@agroci.com",
  "password": "Password123!"
}
```

**Réponse attendue :**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "...",
    "user": { ... }
  }
}
```

**2. Copiez le token, puis testez la route des rôles :**
```http
GET http://localhost:5000/api/users/roles
Authorization: Bearer <VOTRE_TOKEN_ICI>
```

**Réponse attendue :**
```json
{
  "success": true,
  "data": [
    { "id": "...", "nomRole": "ADMIN", "description": "..." },
    { "id": "...", "nomRole": "RH", "description": "..." },
    { "id": "...", "nomRole": "DIRECTEUR", "description": "..." },
    { "id": "...", "nomRole": "MANAGER", "description": "..." },
    { "id": "...", "nomRole": "EMPLOYE", "description": "..." }
  ]
}
```

#### B. Depuis le navigateur (après connexion)

Ouvrez directement dans le navigateur (après vous être connecté) :
```
http://localhost:5000/api/users/roles
```

**Si vous voyez du JSON → Les routes fonctionnent !**
**Si vous voyez "Unauthorized" → Problème d'authentification**

---

### ÉTAPE 4 : Vérifier les logs du backend

Dans la fenêtre PowerShell du backend, cherchez :

#### ✅ Logs normaux :
```
✓ Application démarrée sur http://localhost:5000
✓ Base de données connectée
```

#### ❌ Logs d'erreur :
```
Error: connect ECONNREFUSED 127.0.0.1:5432
→ PostgreSQL n'est pas démarré

PrismaClientKnownRequestError: Invalid `prisma.role.findMany()`
→ Problème de schéma Prisma (exécutez npx prisma generate)

Unknown argument `nom`. Did you mean `nomRole`?
→ Code obsolète (déjà corrigé dans les fichiers)
```

---

### ÉTAPE 5 : Vérifier les erreurs dans la console navigateur (F12)

Allez sur `http://localhost:3000/hr/create-user` (connecté en RH)

**Dans l'onglet "Console" :**

#### ✅ Messages normaux :
```
✅ Données des rôles: [...]
✅ Données des positions: [...]
✅ Données des managers: [...]
```

#### ❌ Messages d'erreur :

**Erreur 401 (Unauthorized) :**
```
GET http://localhost:5000/api/users/roles 401 (Unauthorized)
```
→ **Solution :** Reconnectez-vous en tant que RH ou Admin

**Erreur 403 (Forbidden) :**
```
GET http://localhost:5000/api/users/roles 403 (Forbidden)
```
→ **Solution :** Votre compte n'a pas le rôle RH ou Admin

**Erreur 500 (Internal Server Error) :**
```
GET http://localhost:5000/api/users/roles 500 (Internal Server Error)
```
→ **Solution :** Regardez les logs du backend pour voir l'erreur précise

**Erreur de connexion :**
```
GET http://localhost:5000/api/users/roles net::ERR_CONNECTION_REFUSED
```
→ **Solution :** Le backend n'est pas démarré

---

## 📊 VÉRIFICATION COMPLÈTE - CHECKLIST

Cochez chaque élément :

- [ ] PostgreSQL est démarré
- [ ] Le fichier `.env` existe dans `backend/` avec `DATABASE_URL`
- [ ] Les migrations Prisma sont appliquées (`npx prisma migrate dev`)
- [ ] Le client Prisma est généré (`npx prisma generate`)
- [ ] Les données sont créées (`node MIGRATION_COMPLETE.js`)
- [ ] Le backend est démarré (`npm run dev`)
- [ ] Vous êtes connecté en tant que **RH** ou **ADMIN**
- [ ] Le token JWT est présent dans Local Storage
- [ ] La page `/hr/create-user` charge sans erreur
- [ ] La console navigateur (F12) ne montre pas d'erreur 401/403/500

---

## 🚨 ERREURS FRÉQUENTES ET SOLUTIONS

### Erreur : "Cannot find module '@prisma/client'"
```powershell
cd backend
npm install
npx prisma generate
```

### Erreur : "Invalid `prisma.role.findMany()` - Unknown argument `nom`"
**Cette erreur a été corrigée dans les fichiers suivants :**
- `backend/src/services/user.service.ts`
- `backend/src/services/absence.service.ts`
- `backend/src/services/evaluation.service.ts`
- `backend/MIGRATION_COMPLETE.js`

**Solution :** Redémarrez le backend (Ctrl+C puis `npm run dev`)

### Erreur : "Column 'nomRole' does not exist"
```powershell
npx prisma migrate reset --force
npx prisma migrate dev
node MIGRATION_COMPLETE.js
```

### Erreur : Dropdowns toujours vides malgré tout
**Causes possibles :**

1. **Cache du navigateur :**
   - Appuyez sur **Ctrl+Shift+R** (hard refresh)
   - Ou videz le cache complet

2. **Ancien code frontend en mémoire :**
   ```powershell
   cd frontend
   Remove-Item -Recurse -Force .vite
   npm run dev
   ```

3. **Token JWT expiré :**
   - Déconnectez-vous
   - Reconnectez-vous
   - Réessayez

4. **Routes frontend incorrectes :**
   Vérifiez que `frontend/src/services/user.service.ts` contient :
   ```typescript
   getRoles: () => api.get('/users/roles'),
   getPositions: () => api.get('/users/positions'),
   getManagers: () => api.get('/users/managers'),
   ```

---

## 🎯 TEST FINAL

Une fois TOUT corrigé :

1. **Connectez-vous en RH** (`rh@agroci.com` / `Password123!`)
2. **Allez sur** `http://localhost:3000/hr/create-user`
3. **Ouvrez F12 → Console**
4. **Rechargez la page (F5)**

**Résultat attendu :**
```
✅ Données des rôles: (5) [{…}, {…}, {…}, {…}, {…}]
✅ Données des positions: (11) [{…}, {…}, ...]
✅ Données des managers: (4) [{…}, {…}, {…}, {…}]
```

**Les dropdowns doivent afficher :**
- 🔹 Rôle : ADMIN, RH, DIRECTEUR, MANAGER, EMPLOYE
- 🔹 Position : Directeur Général, Directeur RH, Manager RH, ...
- 🔹 Hiérarchie : Admin Admin (admin@agroci.com), ...

---

## 💡 SI RIEN NE FONCTIONNE

**Envoyez-moi ces informations :**

1. **Le résultat de :**
   ```powershell
   cd backend
   node DIAGNOSTIC_COMPLET.js
   ```

2. **Les logs du backend** (copie de la fenêtre PowerShell)

3. **Les erreurs dans la console navigateur** (F12 → onglet Console)

4. **La réponse de cette URL** (dans le navigateur, après connexion RH) :
   ```
   http://localhost:5000/api/users/roles
   ```

5. **Vérifiez votre rôle actuel :**
   ```
   F12 → Console → Tapez :
   JSON.parse(localStorage.getItem('user'))
   ```
   Regardez le champ `roles` → doit contenir `RH` ou `ADMIN`

---

## 🎉 SUCCÈS !

Si les dropdowns affichent des options, **FÉLICITATIONS !** 

Le problème est résolu. Vous pouvez maintenant créer des utilisateurs ! 🚀

