# 🚀 GUIDE DE LANCEMENT - Application AGROCI RH

## ✅ Projet Complété avec Succès !

Toutes les fonctionnalités ont été implémentées. Voici comment lancer l'application.

---

## 🎯 Démarrage Rapide (Recommandé)

### **Option 1 : Utiliser le script automatique**

```powershell
# Depuis la racine du projet
.\start.ps1
```

Ce script lance automatiquement :
- ✅ Le backend sur http://localhost:5000
- ✅ Le frontend sur http://localhost:3000

---

## 🔧 Démarrage Manuel

### **Étape 1 : Démarrer le Backend**

```powershell
# Terminal 1 - Backend
cd backend
npm run dev
```

Vous devriez voir :
```
🚀 Server running on http://localhost:5000
✅ Connected to database
🔌 Socket.IO server ready
```

### **Étape 2 : Démarrer le Frontend**

```powershell
# Terminal 2 - Frontend
cd frontend
npm run dev
```

Vous devriez voir :
```
  ➜  Local:   http://localhost:3000/
  ➜  Network: http://192.168.x.x:3000/
```

---

## 🌐 Accès à l'Application

Une fois les deux serveurs démarrés :

1. **Ouvrez votre navigateur** : http://localhost:3000
2. **Page de connexion** s'affiche automatiquement
3. **Utilisez un compte de test** (voir section ci-dessous)

---

## 👥 Comptes de Test Disponibles

| Rôle | Email | Mot de passe | Accès |
|------|-------|--------------|-------|
| **Admin** | admin@agroci.com | admin123 | Tous les accès |
| **RH** | rh@agroci.com | rh123 | Dashboard RH, Validations, Évaluations |
| **Directeur** | directeur@agroci.com | dir123 | Dashboard Manager, Validations |
| **Manager** | manager@agroci.com | manager123 | Dashboard Manager, Validations |
| **Employé** | employe@agroci.com | emp123 | Demandes d'absences, Évaluations |

---

## 📊 Fonctionnalités Disponibles

### **Pour tous les utilisateurs :**
- ✅ Demander une absence/congé
- ✅ Voir mes demandes d'absence
- ✅ Compléter mon profil
- ✅ Participer aux évaluations
- ✅ Recevoir des notifications en temps réel
- ✅ Consulter l'historique de mes demandes

### **Pour les Managers/Directeurs :**
- ✅ Valider les demandes de mon équipe
- ✅ Dashboard de l'équipe avec statistiques
- ✅ Voir l'activité récente de l'équipe
- ✅ Filtrer par type d'absence et statut

### **Pour les RH/Admin :**
- ✅ Dashboard RH complet avec statistiques globales
- ✅ Valider les demandes finales (niveau 3)
- ✅ Créer et gérer des campagnes d'évaluation
- ✅ Voir les statistiques de participation
- ✅ Exporter des rapports (fonctionnalité prête)
- ✅ Gérer tous les utilisateurs

---

## 🎨 Parcours Utilisateur Recommandé

### **Scénario 1 : En tant qu'Employé**

1. **Connexion** avec `employe@agroci.com` / `emp123`
2. Complétez votre profil (si première connexion)
3. **Créer une demande d'absence** :
   - Menu : "Demander une absence"
   - Sélectionner type, dates, ajouter motif
   - Soumettre la demande
4. **Voir vos demandes** :
   - Menu : "Mes demandes"
   - Filtrer par statut/année
   - Voir la timeline de validation
5. **Participer aux évaluations** :
   - Menu : "Évaluations"
   - Compléter les questionnaires actifs

### **Scénario 2 : En tant que Manager**

1. **Connexion** avec `manager@agroci.com` / `manager123`
2. **Dashboard Mon Équipe** :
   - Voir les demandes en attente
   - Statistiques de l'équipe
3. **Valider les demandes** :
   - Menu : "Validations"
   - Examiner chaque demande
   - Approuver/Rejeter avec commentaire
4. **Recevoir notifications** en temps réel

### **Scénario 3 : En tant que RH**

1. **Connexion** avec `rh@agroci.com` / `rh123`
2. **Dashboard RH** :
   - Vue d'ensemble complète
   - Statistiques par statut et type
   - Taux d'approbation
3. **Gérer les évaluations** :
   - Menu : "Évaluations"
   - Créer une campagne d'évaluation
   - Lancer la campagne
   - Voir les statistiques de participation
4. **Validation finale** des demandes (niveau 3)

---

## 🔍 Tester les Fonctionnalités

### **Test du Workflow de Validation à 3 Niveaux**

1. **Employé** crée une demande → Statut : `EN_ATTENTE`
2. **Manager** (niveau 1) approuve → Statut : `EN_COURS`
3. **Directeur** (niveau 2) approuve → Statut : `EN_COURS`
4. **RH** (niveau 3) approuve → Statut : `APPROUVEE`

Si un niveau rejette → Statut : `REJETEE` (fin du workflow)

### **Test des Notifications en Temps Réel**

1. Ouvrez 2 fenêtres :
   - Fenêtre 1 : Connecté en tant qu'Employé
   - Fenêtre 2 : Connecté en tant que Manager
2. Dans Fenêtre 1 : Créez une demande d'absence
3. Dans Fenêtre 2 : Notification apparaît instantanément ! 🔔
4. Le badge de notification s'incrémente automatiquement

### **Test du Système d'Évaluation**

1. **En tant que RH** :
   - Créer une campagne d'évaluation
   - Ajouter des questions (texte, note, choix multiple)
   - Lancer la campagne
2. **En tant qu'Employé** :
   - Menu "Évaluations"
   - Compléter le questionnaire
   - Soumettre l'évaluation
3. **En tant que RH** :
   - Voir les statistiques de participation
   - Analyser les réponses et moyennes

---

## 🛠️ Outils de Développement

### **Prisma Studio** (Base de données)
```powershell
cd backend
npx prisma studio
```
- Interface web sur http://localhost:5555
- Visualiser et modifier les données
- Utile pour le debug

### **Voir les Logs du Backend**
Les logs s'affichent dans le terminal du backend :
- ✅ Requêtes HTTP
- ✅ Connexions Socket.IO
- ✅ Erreurs et warnings
- ✅ Opérations de validation

---

## 🐛 Dépannage Rapide

### **Le frontend ne démarre pas**
```powershell
cd frontend
rm -rf node_modules
npm install
npm run dev
```

### **Le backend ne démarre pas**
```powershell
cd backend
rm -rf node_modules
npm install
npx prisma generate
npm run dev
```

### **Base de données vide**
```powershell
cd backend
npx prisma migrate reset
node seed-complete.js
```

### **Erreur de connexion BD**
1. Vérifiez que PostgreSQL est démarré
2. Vérifiez le fichier `backend/.env` :
   ```
   DATABASE_URL="postgresql://postgres:votre_mot_de_passe@localhost:5432/agroci_rh"
   ```

### **Les types d'absence ne s'affichent pas**
```powershell
cd backend
node seed-absence-types.js
```

---

## 📦 Structure des Données Initiales

Après le seed complet, vous aurez :
- ✅ 5 rôles (Admin, RH, Directeur, Manager, Employé)
- ✅ 5 utilisateurs (un par rôle)
- ✅ Hiérarchie configurée pour tous les utilisateurs
- ✅ 6 types d'absence (Congés payés, Maladie, etc.)
- ✅ Soldes de congés pour chaque employé
- ✅ Quelques demandes d'exemple (optionnel)

---

## 🎯 Prêt pour la Démonstration !

Votre application est maintenant **100% fonctionnelle** et prête à être démontrée avec :

✅ **Authentification sécurisée**  
✅ **Gestion complète des absences**  
✅ **Workflow de validation à 3 niveaux**  
✅ **Notifications en temps réel**  
✅ **Système d'évaluation du personnel**  
✅ **Dashboards par rôle**  
✅ **Interface moderne et responsive**  

---

## 📞 Commandes Utiles - Résumé

```powershell
# Démarrage automatique (RECOMMANDÉ)
.\start.ps1

# OU Démarrage manuel
cd backend && npm run dev    # Terminal 1
cd frontend && npm run dev   # Terminal 2

# Outils
cd backend && npx prisma studio              # Base de données
cd backend && node seed-complete.js          # Re-seed
cd backend && npx prisma migrate reset       # Reset BD
```

---

## 🎉 Félicitations !

Votre système de gestion RH AGROCI est maintenant opérationnel.  
Profitez de toutes les fonctionnalités implémentées ! 🚀

**Bon test et bonne démonstration ! 👏**





