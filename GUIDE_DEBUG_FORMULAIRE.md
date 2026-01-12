# 🔍 GUIDE DE DEBUG - Formulaire Nouvelle Recrue

## ❌ Problème : "Rien ne se passe quand je clique sur Terminer"

### **Causes Possibles**

1. **Validation Zod qui bloque silencieusement**
2. **Champs obligatoires manquants**
3. **Erreurs de console non visibles**
4. **Form submission qui ne se déclenche pas**

---

## 🛠️ Solutions Appliquées

### **1. Validation Avant Soumission**

Ajout de validations explicites avec messages d'erreur clairs :

```typescript
const onSubmit = (data: CompleteProfileFormData) => {
  console.log('🚀 Soumission du formulaire - Envoi au service RH:', data);
  
  // Validation finale
  if (!data.nom || !data.prenoms) {
    toast.error('Veuillez renseigner votre nom et prénoms');
    setCurrentStep(1);  // Retour à l'étape 1
    return;
  }
  
  if (!data.telPrincipal) {
    toast.error('Veuillez renseigner votre numéro de téléphone principal');
    setCurrentStep(3);  // Retour à l'étape 3
    return;
  }
  
  mutation.mutate(data);
};
```

**Résultat** : Si un champ obligatoire manque, l'utilisateur est :
- ✅ Alerté avec un message clair
- ✅ Redirigé vers l'étape concernée
- ✅ Peut corriger et réessayer

---

### **2. Correction du Select "Lien de Parenté"**

**Problème** : Warning Console
```
Select is changing from uncontrolled to controlled
```

**Avant** :
```tsx
<Select onValueChange={(value) => setValue('lienContactUrgence', value)}>
  {/* Pas de value définie = uncontrolled */}
</Select>
```

**Après** :
```tsx
<Select 
  value={lienContactUrgence}  // ← Maintenant contrôlé
  onValueChange={(value) => setValue('lienContactUrgence', value)}
>
</Select>
```

**Résultat** : Plus de warning console ✅

---

### **3. Logs de Debug Ajoutés**

Pour diagnostiquer le problème :

```typescript
// Log au clic sur le bouton
onClick={(e) => {
  console.log('🔘 Clic sur le bouton Terminer');
}}

// Log lors de la soumission
const onSubmit = (data: CompleteProfileFormData) => {
  console.log('🚀 Soumission du formulaire - Envoi au service RH:', data);
  // ...
};
```

---

## 🧪 Comment Débugger

### **Étape 1 : Ouvrir la Console**
1. Appuyez sur `F12` dans le navigateur
2. Allez dans l'onglet "Console"
3. Gardez cette fenêtre ouverte

### **Étape 2 : Remplir le Formulaire**
Remplissez toutes les 5 étapes avec des données de test

### **Étape 3 : Cliquer sur "Terminer"**

#### **Scénario A : Vous voyez ce log**
```
🔘 Clic sur le bouton Terminer
```
✅ Le bouton fonctionne  
❌ La soumission ne se déclenche pas  

**Solution** : Vérifiez les champs obligatoires

---

#### **Scénario B : Vous voyez ce log**
```
🔘 Clic sur le bouton Terminer
🚀 Soumission du formulaire - Envoi au service RH: {...}
```
✅ Le formulaire est soumis correctement  
✅ Les données sont envoyées  

**Si pas de redirection** : Vérifiez la mutation et le backend

---

#### **Scénario C : Vous voyez un message d'erreur**
```
❌ Veuillez renseigner votre nom et prénoms
```
ou
```
❌ Veuillez renseigner votre numéro de téléphone principal
```

✅ La validation fonctionne  
✅ Vous êtes redirigé vers l'étape concernée  
✅ Remplissez le champ manquant et réessayez

---

#### **Scénario D : Aucun log**
❌ Le clic ne se déclenche pas  

**Solutions** :
1. Rechargez la page (`Ctrl + F5`)
2. Vérifiez que le frontend est bien démarré
3. Vérifiez qu'il n'y a pas d'erreurs en rouge dans la console

---

## 📋 Checklist de Vérification

Avant de cliquer sur "Terminer", vérifiez que vous avez rempli :

### **✅ Étape 1 : Informations Personnelles**
- [x] Nom
- [x] Prénoms
- [x] Genre
- [x] Date de naissance

### **✅ Étape 2 : Pièce d'Identité**
- [x] Nature de la pièce
- [x] Numéro de la pièce
- [x] Fichier pièce d'identité uploadé
- [x] CMU : Oui ou Non sélectionné
- [x] Fichier certificat de résidence uploadé

### **✅ Étape 3 : Contact et Administratif**
- [x] **Téléphone principal** (OBLIGATOIRE)
- [x] Email
- [x] Adresse

### **✅ Étape 4 : Informations Vestimentaires**
- [x] Pointure
- [x] Taille tee-shirt
- [x] Taille pantalon

### **✅ Étape 5 : Contact d'Urgence**
- [x] Nom du contact
- [x] Prénom du contact
- [x] Lien de parenté
- [x] Téléphone du contact

---

## 🚨 Erreurs Courantes

### **Erreur 1 : "TypeError: Cannot read property 'mutate' of undefined"**

**Cause** : Le service `userService.completeProfile` n'existe pas ou n'est pas bien importé

**Solution** : Vérifier `frontend/src/services/user.service.ts`

---

### **Erreur 2 : "Network Error" ou "500 Internal Server Error"**

**Cause** : Le backend n'est pas démarré ou a un problème

**Solution** :
1. Vérifier que le backend tourne : `http://localhost:5000/api/health`
2. Redémarrer le backend : `cd backend && npm run dev`

---

### **Erreur 3 : "Validation Error"**

**Cause** : Un champ obligatoire dans le schéma Zod n'est pas rempli

**Solution** : Les messages d'erreur ajoutés vous redirigent automatiquement vers l'étape concernée

---

## 🎯 Test Manuel Complet

### **Test 1 : Validation des Champs Obligatoires**

1. Remplissez toutes les étapes SAUF le nom
2. Cliquez sur "Terminer"
3. **Résultat attendu** : Message "Veuillez renseigner votre nom et prénoms" + retour à l'étape 1 ✅

---

### **Test 2 : Soumission Complète**

1. Remplissez TOUTES les étapes avec des données valides
2. Ouvrez la console (F12)
3. Cliquez sur "Terminer"
4. **Résultats attendus** :
   - Log : "🔘 Clic sur le bouton Terminer"
   - Log : "🚀 Soumission du formulaire..."
   - Toast : "Profil complété avec succès ! Envoyé au service RH..."
   - Redirection vers `/dashboard` après 1,5 sec

---

### **Test 3 : Validation du Select CMU**

1. Allez à l'étape 2
2. Sélectionnez "Oui" pour CMU
3. Essayez de sélectionner "Non"
4. **Résultat attendu** : Seul "Non" reste sélectionné (pas les deux) ✅

---

### **Test 4 : Upload de Fichiers**

1. Allez à l'étape 2
2. Cliquez sur "Parcourir les fichiers"
3. Sélectionnez un fichier
4. **Résultat attendu** : Nom du fichier affiché avec ✓

---

## 📊 Tableau de Diagnostic

| Symptôme | Cause Probable | Solution |
|----------|----------------|----------|
| Rien ne se passe au clic | Validation Zod bloque | Voir logs console + messages toast |
| Warning "uncontrolled to controlled" | Select sans value | Corrigé : ajout value={lienContactUrgence} |
| Message "Veuillez renseigner..." | Champ obligatoire manquant | Remplir le champ et réessayer |
| Pas de redirection | Mutation échoue | Vérifier console + backend |
| "Network Error" | Backend pas démarré | Redémarrer backend |

---

## 🔧 Commandes Utiles

```powershell
# Redémarrer tout
.\start.ps1

# Voir les logs backend
cd backend
npm run dev

# Voir les logs frontend
cd frontend
npm run dev

# Tester l'API backend
curl http://localhost:5000/api/health
```

---

## ✅ Validation Finale

Si vous voyez cette séquence dans la console, **TOUT FONCTIONNE** :

```
🔘 Clic sur le bouton Terminer
🚀 Soumission du formulaire - Envoi au service RH: {
  nom: "KOUASSI",
  prenoms: "Jean",
  telPrincipal: "0123456789",
  ...
}
✅ Profil complété avec succès ! Envoyé au service RH...
→ Redirection vers /dashboard
```

---

**Date de création** : Octobre 2025  
**Version** : 1.0




