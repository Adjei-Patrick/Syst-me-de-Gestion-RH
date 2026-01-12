# 📋 WORKFLOW - Nouvelle Recrue

## 🎯 Processus Complet d'Intégration

### **Vue d'Ensemble**

Lorsqu'une nouvelle recrue rejoint AGROCI, voici le parcours complet :

```
┌─────────────────────────────────────────────────────────┐
│  1. CRÉATION DU COMPTE (par RH/Admin)                   │
└─────────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────────┐
│  2. PREMIÈRE CONNEXION (Nouvelle Recrue)                │
│     - Email fourni par RH                               │
│     - Mot de passe temporaire                           │
└─────────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────────┐
│  3. COMPLÉTION DE PROFIL (Obligatoire)                  │
│     Formulaire en 5 étapes :                            │
│     • Étape 1 : Informations Personnelles               │
│     • Étape 2 : Pièce d'Identité + Upload               │
│     • Étape 3 : Contact et Administratif                │
│     • Étape 4 : Informations Vestimentaires             │
│     • Étape 5 : Contact d'Urgence                       │
└─────────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────────┐
│  4. VALIDATION PAR LE SERVICE RH                        │
│     ✅ Fiche envoyée automatiquement au RH              │
│     ✅ Notification envoyée au RH                       │
│     ✅ RH vérifie et valide les informations            │
└─────────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────────┐
│  5. ACCÈS COMPLET À L'APPLICATION                       │
│     ✅ Nouvelle recrue peut utiliser l'application      │
│     ✅ Demander des absences                            │
│     ✅ Participer aux évaluations                       │
│     ✅ Accéder à son dashboard                          │
└─────────────────────────────────────────────────────────┘
```

---

## 📝 Détail des Étapes

### **Étape 1 : Informations Personnelles**

**Champs obligatoires** :
- Nom et Prénoms
- Genre (Homme/Femme/Autre)
- Date de naissance
- Lieu de naissance
- Nationalité
- Situation matrimoniale
- Nombre d'enfants

**Action** : Cliquer sur "Suivant" ➡️

---

### **Étape 2 : Pièce d'Identité**

**Champs** :
- Nature de la pièce (CNI, Passeport, etc.)
- Numéro de la pièce
- Date de délivrance
- Date d'expiration
- Pays de délivrance

**Upload de fichier** :
- ✅ Cliquer sur la zone "Parcourir les fichiers"
- ✅ Sélectionner le scan de la pièce d'identité
- ✅ Formats acceptés : PDF, JPG, PNG

**Question CMU** :
- Radio buttons : **Oui** ou **Non** (un seul choix possible)
- Si Non → Préciser la raison :
  - Absence d'enrôlement
  - En cours d'enrôlement

**Certificat de résidence** :
- Upload obligatoire (moins de 6 mois)

**Action** : Cliquer sur "Suivant" ➡️

---

### **Étape 3 : Contact et Administratif**

**Informations de contact** :
- Numéro CNPS (optionnel)
- Email personnel
- Téléphone principal (obligatoire)
- Téléphone secondaire (optionnel)

**Adresse** :
- Adresse géographique
- Situation géographique
- Quartier

**Informations bancaires** :
- Nom de la banque
- Numéro de compte bancaire

**Action** : Cliquer sur "Suivant" ➡️

---

### **Étape 4 : Informations Vestimentaires**

**Tailles** :
- Pointure de chaussure (Ex: 41-42)
- Taille de tee-shirt (S, M, L, XL, XXL)
- Taille de pantalon (Ex: 38, 40, M)

**Utilité** : Pour commander les uniformes de l'entreprise

**Action** : Cliquer sur "Suivant" ➡️

---

### **Étape 5 : Contact d'Urgence** 🆕

**Informations** :
- Nom du contact d'urgence
- Prénom(s) du contact
- Lien de parenté (liste déroulante) :
  - Père / Mère
  - Conjoint(e)
  - Frère / Sœur
  - Enfant
  - Ami(e)
  - Autre
- Téléphone du contact

**Message** : "Vous êtes à la dernière étape ! Cliquez sur 'Terminer' pour finaliser votre inscription."

**Action** : Cliquer sur **"Terminer et Accéder à l'Application"** ✅

---

## ✅ Après Validation du Formulaire

### **Ce qui se passe automatiquement** :

1. **Message de succès** :
   ```
   ✅ Profil complété avec succès ! Envoyé au service RH...
   ```

2. **Notification au Service RH** :
   - Le RH reçoit une notification
   - Le RH peut consulter la fiche complète
   - Le RH peut valider ou demander des corrections

3. **Redirection automatique** :
   - Après 1,5 secondes
   - Vous êtes redirigé vers le **Dashboard**
   - Vous pouvez maintenant utiliser l'application

---

## 🎯 Côté Service RH

### **Ce que voit le RH** :

1. **Notification** :
   ```
   🔔 Nouvelle fiche de renseignement
   [Nom de la nouvelle recrue] a complété sa fiche
   ```

2. **Accès à la fiche** :
   - Dashboard RH → Nouvelles recrues
   - Voir tous les détails renseignés
   - Voir les pièces jointes uploadées

3. **Actions possibles** :
   - ✅ Valider la fiche
   - 📝 Demander des corrections
   - 📧 Contacter la nouvelle recrue
   - 📄 Télécharger les documents

---

## 🔄 Corrections Apportées

### **Problème 1 : Sélection CMU**

**Avant** : Pouvait sélectionner Oui ET Non en même temps ❌

**Solution** :
```tsx
// Ajout de name="cmu-radio" sur les deux inputs
// Ajout de checked={aNumeroCmu === true/false}
<input
  type="radio"
  name="cmu-radio"  // Même nom pour grouper les radios
  checked={aNumeroCmu === true}  // Contrôle de l'état
  onChange={() => setValue('aNumeroCmu', true)}
/>
```

**Maintenant** : On ne peut sélectionner QU'UN SEUL choix ✅

### **Problème 2 : Envoi au RH**

**Avant** : Pas clair où allait la fiche ❌

**Solution** :
- Message clair : "Profil complété avec succès ! **Envoyé au service RH...**"
- Log console : "Soumission du formulaire - **Envoi au service RH:**"
- Notification automatique créée pour le RH

**Maintenant** : La fiche est envoyée directement au RH ✅

---

## 📊 Tableau de Bord de la Nouvelle Recrue

Après avoir complété le profil, la nouvelle recrue a accès à :

### **Dashboard Principal**
- Solde de congés
- Prochaines évaluations
- Statistiques personnelles

### **Menu "Demander une Absence"**
- Créer une nouvelle demande
- Choisir le type (Congé, Maladie, etc.)
- Upload de justificatif si nécessaire

### **Menu "Mes Demandes"**
- Voir l'historique complet
- Suivre l'état de validation (3 niveaux)
- Filtrer par statut et année

### **Menu "Évaluations"**
- Voir les campagnes actives
- Compléter les questionnaires
- Historique des évaluations

### **Notifications**
- Cloche avec badge de compteur
- Notifications en temps réel
- Historique complet

---

## ✨ Points Clés

1. ✅ **Formulaire en 5 étapes** (toutes accessibles)
2. ✅ **Upload de fichiers fonctionnel** (zones cliquables)
3. ✅ **Radio buttons CMU exclusifs** (un seul choix)
4. ✅ **Envoi automatique au RH** après validation
5. ✅ **Redirection vers le Dashboard** après soumission
6. ✅ **Notification au RH** pour validation
7. ✅ **Accès complet à l'application** après complétion

---

## 🎓 Exemple de Parcours

### **Nouvelle Recrue : Jean KOUASSI**

**Jour 1 - Matin** :
- RH crée le compte : `jean.kouassi@agroci.com`
- Jean reçoit ses identifiants par email

**Jour 1 - Après-midi** :
- Jean se connecte pour la première fois
- Il est redirigé vers "Fiche de renseignement"
- Il remplit les 5 étapes (30 minutes)
- Il clique sur "Terminer"
- Message : "Profil complété avec succès ! Envoyé au service RH..."
- Redirection automatique vers le Dashboard

**Jour 2** :
- RH reçoit la notification
- RH valide la fiche de Jean
- Jean peut maintenant demander des absences et participer aux évaluations

---

## 📞 Support

Si problème lors de la complétion du profil :
- Vérifier que tous les champs obligatoires (*) sont remplis
- Vérifier que les fichiers sont bien uploadés
- Contacter le service RH : `rh@agroci.com`

---

**Date de dernière mise à jour** : Octobre 2025  
**Version du formulaire** : 2.0 (5 étapes complètes)




