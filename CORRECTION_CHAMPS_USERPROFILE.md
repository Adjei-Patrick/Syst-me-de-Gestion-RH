# 🔧 CORRECTION : Filtrage des champs UserProfile

## ❌ PROBLÈME IDENTIFIÉ

**Erreur Prisma** lors de la mise à jour de `UserProfile` :
```
Invalid `prisma.userProfile.update()` invocation
situationGeographique: "Abidjan",
~~~~~~~~~~~~~~~~~~~~~~~~~~
quartier: "Wily",
```

**Cause** : Les champs `situationGeographique` et `quartier` appartiennent à `EmergencyContact`, pas à `UserProfile`. Le code essayait d'insérer tous les champs restants (`...profileData`) sans vérification.

---

## ✅ SOLUTION APPLIQUÉE

### Ajout d'une **liste blanche** (whitelist) des champs autorisés

**Fichier modifié** : `backend/src/services/user.service.ts`

```typescript
// Liste des champs autorisés pour UserProfile
const allowedProfileFields = [
  'numeroCnps', 'diplomes', 'adresseMail', 
  'telPrincipal', 'telSecondaire', 'telOptionnel',
  'nomBanque', 'numeroCompteBancaire', 
  'pointureChaussure', 'tailleTeeShirt', 'taillePantalon',
  'naturePieceIdentite', 'numeroPieceIdentite', 
  'dateDelivrance', 'dateExpiration', 'paysDelivrance', 
  'pieceJointeIdentite', 'aNumeroCmu', 'raisonNumeroCmu', 
  'certificatResidence'
];

// Nettoyer les données du profil : filtrer et convertir
const cleanedProfileData: any = {};
Object.keys(profileData).forEach(key => {
  // ✅ Ignorer les champs non autorisés
  if (!allowedProfileFields.includes(key)) {
    return; // Champs comme situationGeographique, quartier → IGNORÉS
  }
  
  const value = profileData[key];
  // Convertir les dates en objets Date
  if (['dateDelivrance', 'dateExpiration'].includes(key) && value) {
    cleanedProfileData[key] = new Date(value);
  } else {
    cleanedProfileData[key] = value === undefined ? null : value;
  }
});
```

---

## 🎯 AVANTAGES

✅ **Sécurité** : Empêche l'insertion de champs non autorisés
✅ **Validation stricte** : Seuls les champs du schéma `UserProfile` sont acceptés
✅ **Clarté** : Liste explicite des champs attendus
✅ **Maintenance** : Facile d'ajouter/retirer des champs

---

## 📋 CHAMPS AUTORISÉS DANS USERPROFILE

### 📞 Coordonnées
- `adresseMail`
- `telPrincipal`
- `telSecondaire`
- `telOptionnel`

### 🆔 Pièce d'identité
- `naturePieceIdentite`
- `numeroPieceIdentite`
- `dateDelivrance`
- `dateExpiration`
- `paysDelivrance`
- `pieceJointeIdentite`

### 👔 Tailles
- `pointureChaussure`
- `tailleTeeShirt`
- `taillePantalon`

### 🏥 CMU
- `aNumeroCmu`
- `raisonNumeroCmu`

### 🏦 Informations professionnelles/bancaires
- `numeroCnps`
- `diplomes`
- `nomBanque`
- `numeroCompteBancaire`

### 📄 Documents
- `certificatResidence`

---

## ❌ CHAMPS IGNORÉS (appartiennent à d'autres modèles)

Ces champs sont **automatiquement ignorés** et traités séparément :

### Champs `User`
- `nom`, `prenoms`, `genre`, `dateNaissance`, `lieuNaissance`
- `nationalite`, `adresseGeographique`, `situationMatrimoniale`
- `nombreEnfants`, `nombreEnfantsLegal`

### Champs `EmergencyContact`
- `nomContactUrgence`, `prenomContactUrgence`
- `lienContactUrgence`, `telContactUrgence`
- ❌ **`situationGeographique`** → Pour EmergencyContact uniquement
- ❌ **`quartier`** → Pour EmergencyContact uniquement

---

## 🚀 POUR TESTER

### 1️⃣ Redémarrer le backend
```powershell
cd backend
npm run dev
```

### 2️⃣ Soumettre le formulaire de complétion de profil

### 3️⃣ Vérifier dans les logs backend
Vous devriez voir une soumission réussie sans erreur Prisma.

### 4️⃣ Vérifier dans Prisma Studio
- **Table `UserProfile`** : Contient uniquement les champs autorisés
- **Table `User`** : Contient nom, prenoms, genre, etc.
- **Table `EmergencyContact`** : Contient le contact d'urgence

---

## 📝 RÉCAPITULATIF DES CORRECTIONS TOTALES

### ✅ Correction 1 : Schéma de validation backend
- Ajout de tous les champs manquants
- `raisonNumeroCmu` accepte `null` et chaînes libres

### ✅ Correction 2 : Service utilisateur
- Séparation des données User, UserProfile, EmergencyContact
- Création automatique du contact d'urgence

### ✅ Correction 3 : Migration Prisma
- `telPrincipal` rendu optionnel

### ✅ **Correction 4 (ACTUELLE)** : Filtrage strict
- Liste blanche des champs autorisés pour `UserProfile`
- Ignorance des champs non pertinents

---

**✅ TOUTES LES CORRECTIONS APPLIQUÉES**

Date : 2025-10-29
Statut : **PRÊT POUR TEST FINAL**




