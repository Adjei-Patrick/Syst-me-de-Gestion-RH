# 🚀 DÉMARRAGE RAPIDE - Guide d'exécution

## ⚠️ ÉTAPES CRITIQUES (À FAIRE MAINTENANT)

### Étape 1 : Migration Prisma (OBLIGATOIRE)
```powershell
cd backend
npx prisma migrate dev --name add-service-manager-hierarchy
```

**Ce que cela fait** :
- Ajoute le champ `responsableServiceId` à la table `hierarchies`
- Met à jour le schéma de la base de données
- Génère le client Prisma avec les nouveaux champs

---

### Étape 2 : Redémarrer le backend
```powershell
cd backend
npm run dev
```

**Vérifier que le backend démarre sans erreur**.

---

### Étape 3 : Redémarrer le frontend (si nécessaire)
```powershell
cd ..\frontend
npm run dev
```

---

## ✅ TESTS RAPIDES

### Test 1 : Créer un utilisateur
1. Connectez-vous en tant que RH (`rh@agroci.com` / `Password123!`)
2. Dashboard RH → **"Créer Utilisateur"** (nouvelle carte indigo)
3. Remplir :
   - Matricule : `TEST001`
   - Email : `test@agroci.com`
   - Mot de passe : `Test123!`
   - Nom : `Test`
   - Prénom : `Utilisateur`
   - Rôle : EMPLOYE
   - **Responsable de Service** : Choisir un manager
   - Supérieur Direct : Choisir un manager
   - Directeur : Choisir un directeur
4. Cliquer sur **"Créer l'utilisateur"**

**Résultat attendu** :
- ✅ Message de succès
- ✅ Redirection vers `/hr/new-employees`

---

### Test 2 : Première connexion
1. Déconnectez-vous
2. Connectez-vous avec `test@agroci.com` / `Test123!`

**Résultat attendu** :
- ✅ Redirection automatique vers `/complete-profile`
- ✅ Formulaire en 5 étapes
- ✅ Après soumission : redirection vers `/dashboard`
- ✅ **RH reçoit une notification** 🔔

---

### Test 3 : Demande d'absence
1. Connecté en tant que `test@agroci.com`
2. Cliquer sur **"Nouvelle demande"**
3. Remplir le formulaire :
   - Type : Congé annuel
   - Du : Demain
   - Au : Dans 5 jours
   - Motif : "Test du système"
4. Soumettre

**Résultat attendu** :
- ✅ Message de succès
- ✅ **Notifications envoyées à** :
  - Responsable de Service 🔔
  - Directeur de Département 🔔
  - Tous les RH 🔔

---

### Test 4 : Validation niveau 1 (Responsable de Service)
1. Déconnectez-vous
2. Connectez-vous en tant que Manager (celui défini comme Responsable de Service)
3. Aller à **"Validations en attente"**
4. Approuver la demande

**Résultat attendu** :
- ✅ Message de succès
- ✅ `statutGlobal = "EN_COURS"`  (pas encore approuvé !)
- ✅ **Notifications envoyées à** :
  - Directeur 🔔
  - Employé 🔔

---

### Test 5 : Validation niveau 2 (Directeur)
1. Déconnectez-vous
2. Connectez-vous en tant que Directeur
3. Aller à **"Validations en attente"**
4. Approuver la demande

**Résultat attendu** :
- ✅ Message de succès
- ✅ `statutGlobal = "EN_COURS"`  (toujours pas approuvé !)
- ✅ **Notifications envoyées à** :
  - RH 🔔
  - Employé 🔔

---

### Test 6 : Validation niveau 3 (RH) → FINALE
1. Déconnectez-vous
2. Connectez-vous en tant que RH (`rh@agroci.com`)
3. Aller à **"Validations en attente"**
4. **Approuver la demande**

**Résultat attendu** :
- ✅ Message de succès
- ✅ **`statutGlobal = "APPROUVEE"`**  ✨✨✨
- ✅ **Notifications envoyées à** :
  - Employé (demande approuvée) 🔔
  - Manager (pour information) 🔔

---

## 🔍 VÉRIFICATIONS

### Vérification 1 : Notifications en temps réel
- ✅ La cloche 🔔 dans le header doit afficher le nombre de notifications
- ✅ Cliquer sur la cloche doit afficher les notifications récentes
- ✅ Cliquer sur "Voir toutes les notifications" doit ouvrir `/notifications`

### Vérification 2 : Dashboard RH
- ✅ Carte "Créer Utilisateur" (indigo)
- ✅ Carte "Nouveaux Employés" (bleu)
- ✅ Carte "Validations en Attente" (vert)
- ✅ Carte "Rapports Détaillés" (violet)

### Vérification 3 : Workflow hiérarchique
- ✅ Si `responsableServiceId` est défini → Validation niveau 1 par lui
- ✅ Sinon → Validation niveau 1 par `superieurDirectId`
- ✅ Niveau 2 : `directeurDepartementId`
- ✅ Niveau 3 : **RH uniquement → `statutGlobal = "APPROUVEE"`**

---

## 🐛 DÉPANNAGE

### Erreur : "Cannot find module '@prisma/client'"
```powershell
cd backend
npx prisma generate
```

### Erreur : "Column 'responsableServiceId' does not exist"
```powershell
cd backend
npx prisma migrate dev --name add-service-manager-hierarchy
```

### Notifications ne s'affichent pas
1. Vérifier que le backend Socket.IO fonctionne
2. Ouvrir la console du navigateur (F12)
3. Chercher : `Socket.IO connected` ou des erreurs

### Demande reste "EN_COURS" après validation RH
1. Vérifier que l'utilisateur connecté a bien le rôle "RH"
2. Vérifier dans la base de données : `RequestValidation.niveauValidation = 3`

---

## 📊 COMPTES DE TEST

### RH
- Email : `rh@agroci.com`
- Mot de passe : `Password123!`
- Peut : Créer des utilisateurs, valider niveau 3, voir Dashboard RH

### Manager
- Email : `manager@agroci.com`
- Mot de passe : `Password123!`
- Peut : Valider niveau 1 (si défini comme responsable de service)

### Directeur
- Email : `directeur@agroci.com`
- Mot de passe : `Password123!`
- Peut : Valider niveau 2

### Admin
- Email : `admin@agroci.com`
- Mot de passe : `Password123!`
- Peut : Tout faire

---

## 📝 CHECKLIST FINALE

- [ ] Migration Prisma exécutée (`npx prisma migrate dev`)
- [ ] Backend redémarré (`npm run dev`)
- [ ] Frontend redémarré (si nécessaire)
- [ ] Test 1 : Création d'utilisateur ✅
- [ ] Test 2 : Première connexion ✅
- [ ] Test 3 : Demande d'absence ✅
- [ ] Test 4 : Validation niveau 1 ✅
- [ ] Test 5 : Validation niveau 2 ✅
- [ ] Test 6 : Validation niveau 3 (RH) → APPROUVÉE ✅
- [ ] Vérification : Notifications en temps réel ✅
- [ ] Vérification : Dashboard RH ✅
- [ ] Vérification : Workflow hiérarchique ✅

---

## 🎉 FÉLICITATIONS !

Si tous les tests passent, votre application est maintenant **100% fonctionnelle** avec :

✅ Création d'utilisateurs par RH/Admin  
✅ Complétion de profil à la première connexion  
✅ Validation RH obligatoire pour l'approbation finale  
✅ Notifications temps réel à tous les acteurs  
✅ Hiérarchie flexible (Responsable de Service → Manager → Directeur → RH)

---

**Date** : 2025-10-31  
**Version** : 1.0 (Production Ready)
