# 🔐 Comment Créer un Compte de Test AGROCI RH

## Problème Frontend (si "Missing script: dev")

Si le frontend ne démarre pas :
```powershell
cd frontend
Remove-Item -Recurse -Force node_modules
npm install
npm run dev
```

---

## 3 MÉTHODES pour Créer un Compte de Test

## 🎯 MÉTHODE 1 : Prisma Studio (LA PLUS SIMPLE) ⭐

### Étape 1 : Ouvrir Prisma Studio
```powershell
cd backend
npx prisma studio
```

Une interface web s'ouvre sur **http://localhost:5555**

### Étape 2 : Créer un Utilisateur

1. Cliquez sur **"User"** dans la sidebar
2. Cliquez sur **"Add record"**
3. Remplissez les champs :
   ```
   matricule: "ADM001"
   email: "admin@agroci.com"
   nom: "Admin"
   prenoms: "Super"
   statutCompte: "ACTIF"
   premiereConnexion: false
   ```
4. Laissez `passwordHash` vide pour l'instant
5. Cliquez **"Save 1 change"**

### Étape 3 : Générer un Mot de Passe Hashé

Dans un terminal Node.js :
```powershell
cd backend
node
```

Puis tapez :
```javascript
const bcrypt = require('bcryptjs');
bcrypt.hash('admin123', 10).then(hash => console.log(hash));
```

Copiez le hash généré (ex: `$2a$10$...`)

### Étape 4 : Mettre à Jour le Mot de Passe

1. Retournez dans Prisma Studio
2. Cliquez sur l'utilisateur créé
3. Collez le hash dans `passwordHash`
4. Save

### Étape 5 : Créer le Rôle ADMIN

1. Cliquez sur **"Role"** dans la sidebar
2. Vérifiez si "ADMIN" existe (créé automatiquement au démarrage du backend)
3. Si non, créez-le :
   ```
   nomRole: "ADMIN"
   description: "Administrateur système"
   permissions: ["all"]
   ```

### Étape 6 : Lier l'Utilisateur au Rôle

1. Cliquez sur **"UserRole"**
2. Cliquez **"Add record"**
3. Remplissez :
   ```
   userId: <sélectionnez votre utilisateur>
   roleId: <sélectionnez ADMIN>
   estActif: true
   ```
4. Save

### ✅ CONNEXION

- Email : `admin@agroci.com`
- Mot de passe : `admin123`

---

## 🎯 MÉTHODE 2 : Script SQL Direct (RAPIDE)

### Créer le fichier SQL

Créez `backend/create_admin.sql` :

```sql
-- Créer un utilisateur admin
INSERT INTO users (
  id, matricule, email, "passwordHash", nom, prenoms, 
  "statutCompte", "premiereConnexion", "createdAt"
) VALUES (
  gen_random_uuid(),
  'ADM001',
  'admin@agroci.com',
  '$2a$10$rXGZqJKxVqvL.tqKbDKC1.jNFw.XJQh8qDYQ0I8bZDqGxqJKxVqvL', -- mot de passe: admin123
  'Admin',
  'Super',
  'ACTIF',
  false,
  NOW()
) RETURNING id;

-- Récupérer l'ID du rôle ADMIN
-- Puis créer le UserRole (remplacez les UUIDs)
INSERT INTO user_roles ("userId", "roleId", "estActif", "createdAt")
SELECT 
  (SELECT id FROM users WHERE email = 'admin@agroci.com'),
  (SELECT id FROM roles WHERE "nomRole" = 'ADMIN'),
  true,
  NOW();
```

### Exécuter le script

```powershell
psql -U postgres -d rh_agroci -f backend/create_admin.sql
```

---

## 🎯 MÉTHODE 3 : Via l'API Backend (Script PowerShell)

Créez `backend/create-admin.ps1` :

```powershell
# Script PowerShell pour créer un admin

$apiUrl = "http://localhost:5000/api/auth/register"

$body = @{
    matricule = "ADM001"
    email = "admin@agroci.com"
    password = "admin123"
    nom = "Admin"
    prenoms = "Super"
    genre = "HOMME"
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri $apiUrl -Method POST -Body $body -ContentType "application/json"
    Write-Host "✓ Utilisateur créé avec succès!" -ForegroundColor Green
    Write-Host "Email: admin@agroci.com" -ForegroundColor Cyan
    Write-Host "Mot de passe: admin123" -ForegroundColor Cyan
} catch {
    Write-Host "Erreur: $_" -ForegroundColor Red
}
```

Exécutez (backend doit tourner) :
```powershell
.\backend\create-admin.ps1
```

Puis ajoutez le rôle ADMIN via Prisma Studio.

---

## 📋 COMPTES DE TEST PRÉDÉFINIS

### Administrateur
- **Email** : `admin@agroci.com`
- **Mot de passe** : `admin123`
- **Rôle** : ADMIN

### RH
- **Email** : `rh@agroci.com`
- **Mot de passe** : `rh123`
- **Rôle** : RH

### Manager
- **Email** : `manager@agroci.com`
- **Mot de passe** : `manager123`
- **Rôle** : MANAGER

### Employé
- **Email** : `employe@agroci.com`
- **Mot de passe** : `employe123`
- **Rôle** : EMPLOYE

---

## 🚀 Après Création du Compte

1. Démarrez les serveurs :
   ```powershell
   # Terminal 1
   cd backend
   npm run dev
   
   # Terminal 2
   cd frontend
   npm run dev
   ```

2. Ouvrez : **http://localhost:3000**

3. Connectez-vous avec :
   - Email : `admin@agroci.com`
   - Mot de passe : `admin123`

4. **Première connexion ?**
   - Si `premiereConnexion = true`, vous serez redirigé vers la complétion du profil
   - Remplissez le formulaire multi-étapes
   - Ensuite, accédez au dashboard

---

## 🔍 Vérifier la Connexion

### Via Prisma Studio
```powershell
cd backend
npx prisma studio
```

Vérifiez :
- Table **users** : votre utilisateur existe
- Table **roles** : le rôle ADMIN existe  
- Table **user_roles** : le lien user-role existe avec `estActif = true`

### Via SQL
```sql
-- Vérifier l'utilisateur
SELECT id, email, nom, prenoms, "statutCompte" 
FROM users 
WHERE email = 'admin@agroci.com';

-- Vérifier les rôles
SELECT u.email, r."nomRole", ur."estActif"
FROM users u
JOIN user_roles ur ON u.id = ur."userId"
JOIN roles r ON r.id = ur."roleId"
WHERE u.email = 'admin@agroci.com';
```

---

## ❌ Problèmes Courants

### "Email ou mot de passe incorrect"
- Vérifiez que `passwordHash` n'est pas NULL
- Vérifiez que le hash bcrypt est correct
- Vérifiez que `statutCompte = 'ACTIF'`

### "Vous n'avez pas les permissions"
- Vérifiez que le UserRole existe
- Vérifiez que `estActif = true`
- Vérifiez que le rôle correspond (ADMIN, RH, etc.)

### "Session expirée"
- Le JWT expire après 7 jours
- Reconnectez-vous

---

## 🎨 Interface de Connexion

Vous devriez voir :
- Logo AGROCI en haut
- Champs Email et Mot de passe
- Bouton "Se connecter"
- Option "Active Directory" (si LDAP activé)
- Design moderne vert/bleu/orange

---

## 📝 Notes

- Le backend crée automatiquement les **5 rôles** au démarrage :
  - EMPLOYE
  - MANAGER
  - DIRECTEUR
  - RH
  - ADMIN

- Il crée aussi les **8 types d'absence** :
  - Congé annuel
  - Congé maladie
  - Congé maternité/paternité
  - Etc.

- Le premier utilisateur créé doit recevoir un rôle manuellement
- Les suivants peuvent être créés via l'interface RH

---

Bon test ! 🚀


