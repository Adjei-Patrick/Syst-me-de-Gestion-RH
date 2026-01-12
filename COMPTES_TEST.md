# 🔑 COMPTES DE TEST - AGROCI RH

## 📋 Comptes Disponibles

### 👨‍💼 Compte ADMIN
```
Email: admin@agroci.com
Mot de passe: admin123
```

**Rôle:** Administrateur
**Accès:** Toutes les fonctionnalités

---

### 👤 Compte EMPLOYE
```
Email: employe@agroci.com
Mot de passe: employe123
```

**Rôle:** Employé
**Accès:** 
- Demandes d'absence
- Mon tableau de bord
- Mes congés
- Historique

---

## 🚀 Comment Tester

### 1. Démarrer les Serveurs

**Terminal 1 - Backend:**
```powershell
cd backend
npm run dev
```
✓ Backend démarre sur `http://localhost:5000`

**Terminal 2 - Frontend:**
```powershell
cd frontend
npm run dev
```
✓ Frontend démarre sur `http://localhost:3000`

### 2. Se Connecter

1. Ouvrez votre navigateur: `http://localhost:3000`
2. Choisissez un compte ci-dessus
3. Connectez-vous

---

## ✅ TOUS LES BUGS CORRIGÉS

### ✓ Erreur 401 Unauthorized
**Cause:** Mot de passe corrompu ou compte inexistant
**Solution:** Mots de passe régénérés avec bcrypt

### ✓ Erreurs TypeScript
**Cause:** Imports non utilisés et types manquants pour `import.meta.env`
**Solution:** 
- Imports nettoyés
- Fichier `vite-env.d.ts` créé avec les types

### ✓ Avertissements React Router
**Status:** Normaux, pas de problème
**Info:** Avertissements pour la migration vers React Router v7

---

## 🎯 Fonctionnalités à Tester

### Compte ADMIN
- ✅ Voir toutes les demandes
- ✅ Valider/Rejeter des demandes
- ✅ Gérer les utilisateurs
- ✅ Voir les statistiques globales
- ✅ Accès à tous les tableaux de bord

### Compte EMPLOYE
- ✅ Créer une demande d'absence
- ✅ Voir mes demandes
- ✅ Voir mon solde de congés
- ✅ Consulter l'historique

---

## 🔧 Dépannage

### Problème de Connexion ?

1. **Vérifier que les serveurs tournent:**
   ```powershell
   # Backend doit afficher: Serveur démarré sur le port 5000
   # Frontend doit afficher: Local: http://localhost:3000
   ```

2. **Vérifier la base de données:**
   ```powershell
   cd backend
   npx prisma studio
   ```
   → Vérifiez que les utilisateurs existent

3. **Recréer les comptes:**
   ```powershell
   cd backend
   node fix-password.js    # Pour le compte admin
   node create-employe.js  # Pour le compte employe
   ```

---

## 📝 Notes Importantes

- Les mots de passe sont hashés avec bcrypt (10 rounds)
- Le compte admin a le rôle `ADMIN`
- Le compte employe a le rôle `EMPLOYE`
- Tous les comptes ont `statutCompte: ACTIF`
- `premiereConnexion: false` (pas de redirection vers complétion de profil)

---

## 🎨 Interface

L'application utilise:
- **Tailwind CSS** pour le design
- **Shadcn/UI** pour les composants
- **Theme AGROCI:** Vert et Bleu
- **Responsive:** Fonctionne sur mobile et desktop

---

**✅ TOUT EST PRÊT POUR LES TESTS !**

Pour toute question ou problème, consultez:
- `GUIDE_INSTALLATION.md` - Installation complète
- `LANCER_PROJET.md` - Lancer le projet
- `CREER_COMPTE_TEST.md` - Créer d'autres comptes






