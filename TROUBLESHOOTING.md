# 🔧 Guide de Dépannage - AGROCI RH

## Erreurs Courantes et Solutions

### 1. ❌ `Cannot read properties of undefined (reading 'findUnique')`

**Cause :** Le serveur backend n'a pas chargé les nouveaux fichiers ou Prisma n'est pas correctement initialisé.

**Solution :**

```powershell
# 1. Arrêtez le serveur backend (Ctrl+C)

# 2. Installez nodemailer (requis pour les emails)
cd backend
npm install nodemailer @types/nodemailer

# 3. Générez le client Prisma
npx prisma generate

# 4. Relancez le serveur
npm run dev
```

**Vérification :** Si vous voyez `✅ Database connected successfully`, le problème est résolu.

---

### 2. ❌ `Module not found: Can't resolve 'nodemailer'`

**Cause :** Le package `nodemailer` n'est pas installé.

**Solution :**

```powershell
cd backend
npm install nodemailer @types/nodemailer
```

Puis redémarrez le serveur backend.

---

### 3. ❌ `Error: Invalid login` lors de l'envoi d'email

**Cause :** Configuration SMTP incorrecte ou mot de passe invalide.

**Solution pour Gmail :**

1. Activez l'authentification à 2 facteurs : https://myaccount.google.com/security
2. Créez un mot de passe d'application : https://myaccount.google.com/apppasswords
3. Dans `backend/.env`, ajoutez :

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=votre-email@gmail.com
SMTP_PASS=mot-de-passe-application-16-caracteres
SMTP_SECURE=false
```

**Note :** Sans configuration SMTP, l'application fonctionne en mode TEST (emails dans console).

---

### 4. ❌ `Port 5000 is already in use`

**Cause :** Un autre processus utilise le port 5000.

**Solution :**

```powershell
# Windows : Tuer le processus sur le port 5000
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# OU changez le port dans backend/.env
PORT=5001
```

---

### 5. ❌ `ECONNREFUSED 127.0.0.1:5000` (Frontend)

**Cause :** Le serveur backend n'est pas démarré.

**Solution :**

```powershell
cd backend
npm run dev
```

Attendez de voir `✅ Database connected successfully` avant d'utiliser le frontend.

---

### 6. ❌ Page blanche ou erreur 404 sur `/register`

**Cause :** Le frontend n'a pas chargé les nouvelles routes.

**Solution :**

```powershell
# Arrêtez le frontend (Ctrl+C)
cd frontend
npm run dev
```

Videz le cache du navigateur (Ctrl+Shift+R) et rechargez la page.

---

### 7. ❌ `Prisma schema not found`

**Cause :** Le fichier `schema.prisma` est introuvable.

**Solution :**

```powershell
cd backend
npx prisma generate
npx prisma migrate dev
```

---

### 8. ❌ `TypeError: Cannot read properties of null (reading 'roles')`

**Cause :** L'utilisateur n'est pas authentifié ou le token JWT est expiré.

**Solution :**

1. Déconnectez-vous
2. Reconnectez-vous avec vos identifiants
3. Si le problème persiste, videz le localStorage du navigateur (F12 > Application > Local Storage > Clear)

---

### 9. ❌ Les demandes d'inscription ne s'affichent pas

**Cause :** Problème de permissions ou routes non protégées correctement.

**Solution :**

1. Vérifiez que vous êtes connecté en tant que RH ou ADMIN
2. Allez sur : http://localhost:3000/hr/registration-requests
3. Si l'erreur persiste, vérifiez les logs du backend

---

### 10. ❌ `prisma.registrationRequest is not a function`

**Cause :** Le modèle `RegistrationRequest` n'existe pas dans le schéma Prisma.

**Solution :**

```powershell
cd backend

# Vérifiez que le modèle existe dans prisma/schema.prisma
# Puis appliquez les migrations
npx prisma migrate dev --name add_registration_request

# Générez le client
npx prisma generate

# Redémarrez le serveur
npm run dev
```

---

## 🔍 Diagnostic Général

### Vérifier l'état du Backend

```powershell
cd backend
npm run dev
```

**Attendez de voir :**
```
✅ Database connected successfully
🚀 Server running on port 5000
⚡ Server is ready!
```

### Vérifier l'état du Frontend

```powershell
cd frontend
npm run dev
```

**Attendez de voir :**
```
VITE v4.x.x ready in xxx ms
➜  Local:   http://localhost:3000/
```

### Vérifier la Base de Données

```powershell
cd backend
npx prisma studio
```

Ouvre Prisma Studio sur http://localhost:5555

---

## 📧 Configuration Email (Mode Production)

### Gmail

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=votre-email@gmail.com
SMTP_PASS=mot-de-passe-application
SMTP_SECURE=false
```

**Important :** Utilisez un mot de passe d'application, pas votre mot de passe Gmail.

### Outlook / Office 365

```env
SMTP_HOST=smtp.office365.com
SMTP_PORT=587
SMTP_USER=votre-email@outlook.com
SMTP_PASS=votre-mot-de-passe
SMTP_SECURE=false
```

### Mode Test (Développement)

Laissez les variables SMTP vides ou commentées. Les emails s'afficheront dans la console du backend.

---

## 🆘 Derniers Recours

### 1. Réinstaller les Dépendances

```powershell
# Backend
cd backend
Remove-Item -Recurse -Force node_modules
npm install
npx prisma generate

# Frontend
cd ../frontend
Remove-Item -Recurse -Force node_modules
npm install
```

### 2. Reset Complet de la Base de Données

**⚠️ ATTENTION : Ceci supprimera TOUTES les données !**

```powershell
cd backend
npx prisma migrate reset
npx prisma generate
npx prisma db seed # Si vous avez un script de seed
```

### 3. Vérifier les Versions

```powershell
node --version    # Devrait être >= 18.x
npm --version     # Devrait être >= 9.x
```

---

## 📞 Besoin d'Aide ?

1. **Consultez les logs du backend** : Des erreurs détaillées y sont affichées
2. **Ouvrez la console du navigateur** (F12) : Vérifiez les erreurs réseau
3. **Vérifiez le fichier `.env`** : Assurez-vous que toutes les variables sont correctes
4. **Consultez la documentation** :
   - `IMPLEMENTATION_COMPLETE.md` - Guide complet
   - `EMAIL_CONFIGURATION.md` - Configuration SMTP
   - `IMPLEMENTATION_SELF_REGISTRATION.md` - Détails techniques

---

## ✅ Checklist de Démarrage Rapide

Avant de tester l'application, assurez-vous que :

- [ ] Le backend tourne sur http://localhost:5000
- [ ] Le frontend tourne sur http://localhost:3000
- [ ] La base de données PostgreSQL est démarrée
- [ ] Nodemailer est installé (`npm list nodemailer` dans backend/)
- [ ] Le client Prisma est généré (`npx prisma generate` dans backend/)
- [ ] Aucun processus n'utilise déjà les ports 3000 ou 5000
- [ ] Les variables d'environnement dans `.env` sont correctes

---

**Dernière mise à jour :** ${new Date().toLocaleDateString('fr-FR')}






