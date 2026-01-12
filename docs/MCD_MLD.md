# Modèle Conceptuel de Données (MCD) - AGROCI RH

## Entités Principales

### 1. UTILISATEUR (User)
- **id_utilisateur** (PK)
- matricule (UNIQUE)
- email (UNIQUE)
- mot_de_passe_hash
- nom
- prenoms
- genre
- date_naissance
- age
- lieu_naissance
- nationalite
- adresse_geographique
- situation_matrimoniale
- nombre_enfants
- nombre_enfants_mariage_legal
- photo_profil
- statut_compte (ACTIF, INACTIF, SUSPENDU)
- date_creation
- date_derniere_connexion
- premiere_connexion (BOOLEAN)

### 2. PROFIL_COMPLEMENTAIRE (UserProfile)
- **id_profil** (PK)
- id_utilisateur (FK)
- numero_cnps
- diplomes
- adresse_mail
- tel_principal
- tel_secondaire
- tel_optionnel
- nom_banque
- numero_compte_bancaire
- pointure_chaussure
- taille_tee_shirt
- taille_pantalon
- nature_piece_identite (CNI, ATTESTATION, CARTE_RESIDENT, PASSEPORT)
- numero_piece_identite
- date_delivrance
- date_expiration
- pays_delivrance
- piece_jointe_identite
- a_numero_cmu (BOOLEAN)
- raison_numero_cmu (ABSENCE_ENROLEMENT, EN_COURS_ENROLEMENT)
- certificat_residence
- date_complet_profil

### 3. CONTACT_URGENCE (EmergencyContact)
- **id_contact** (PK)
- id_utilisateur (FK)
- nom
- prenom
- lien_filiation (PERE, MERE, CONJOINT, ENFANT, FRERE, SOEUR, AMI, AUTRE)
- situation_geographique
- quartier
- numero_telephone
- ordre_priorite (1 ou 2)

### 4. POSTE (Position)
- **id_poste** (PK)
- nom_poste
- description
- departement
- service
- niveau_hierarchique (1-10)
- date_creation

### 5. AFFECTATION_POSTE (UserPosition)
- **id_affectation** (PK)
- id_utilisateur (FK)
- id_poste (FK)
- date_debut
- date_fin (NULL si actuel)
- est_actuel (BOOLEAN)

### 6. ROLE (Role)
- **id_role** (PK)
- nom_role (EMPLOYE, MANAGER, DIRECTEUR, RH, ADMIN)
- description
- permissions (JSON)

### 7. UTILISATEUR_ROLE (UserRole)
- **id_utilisateur_role** (PK)
- id_utilisateur (FK)
- id_role (FK)
- date_attribution
- est_actif (BOOLEAN)

### 8. HIERARCHIE (Hierarchy)
- **id_hierarchie** (PK)
- id_employe (FK → User)
- id_superieur_direct (FK → User)
- id_directeur_departement (FK → User)
- date_debut
- date_fin
- est_actuel (BOOLEAN)

### 9. TYPE_ABSENCE (AbsenceType)
- **id_type_absence** (PK)
- code (CONGE_ANNUEL, CONGE_MALADIE, CONGE_MATERNITE, CONGE_PATERNITE, ABSENCE_AUTORISEE, etc.)
- libelle
- description
- necessite_justificatif (BOOLEAN)
- deduit_salaire (BOOLEAN)
- nombre_jours_max
- couleur_affichage

### 10. DEMANDE_ABSENCE (AbsenceRequest)
- **id_demande** (PK)
- id_utilisateur (FK)
- id_type_absence (FK)
- numero_demande (UNIQUE, format: ABS-YYYYMMDD-XXXX)
- date_debut
- heure_debut
- date_fin
- heure_fin
- duree_jours
- duree_heures
- motif
- commentaires_employe
- statut_global (BROUILLON, EN_ATTENTE, EN_COURS, APPROUVEE, REJETEE, ANNULEE)
- date_creation
- date_derniere_modification
- fichiers_joints (JSON array)

### 11. VALIDATION_DEMANDE (RequestValidation)
- **id_validation** (PK)
- id_demande (FK)
- id_validateur (FK → User)
- niveau_validation (1, 2, 3)
- role_validateur (SUPERIEUR_HIERARCHIQUE, DIRECTEUR_DEPARTEMENT, RH)
- statut (EN_ATTENTE, APPROUVE, REJETE, MODIF_DEMANDEE)
- commentaires
- date_validation
- ordre_validation

### 12. HISTORIQUE_DEMANDE (RequestHistory)
- **id_historique** (PK)
- id_demande (FK)
- id_utilisateur (FK)
- action (CREATION, SOUMISSION, APPROBATION, REJET, MODIFICATION, ANNULATION)
- ancien_statut
- nouveau_statut
- commentaires
- date_action
- adresse_ip

### 13. SOLDE_CONGE (LeaveBalance)
- **id_solde** (PK)
- id_utilisateur (FK)
- annee
- type_conge
- jours_acquis
- jours_pris
- jours_restants
- jours_en_attente
- date_derniere_maj

### 14. CAMPAGNE_EVALUATION (EvaluationCampaign)
- **id_campagne** (PK)
- titre
- description
- type_periode (TRIMESTRIEL, SEMESTRIEL, ANNUEL)
- annee
- periode (Q1, Q2, Q3, Q4, S1, S2)
- date_debut
- date_fin
- statut (PLANIFIEE, EN_COURS, CLOTUREE)
- cible (TOUS, DEPARTEMENT, SERVICE)
- criteres_cible (JSON)
- date_creation

### 15. QUESTIONNAIRE (Questionnaire)
- **id_questionnaire** (PK)
- id_campagne (FK)
- titre
- description
- type_evaluateur (AUTO_EVALUATION, EVALUATION_MANAGER)
- ordre_affichage
- est_obligatoire (BOOLEAN)

### 16. QUESTION (Question)
- **id_question** (PK)
- id_questionnaire (FK)
- texte_question
- type_reponse (TEXTE, NOMBRE, CHOIX_UNIQUE, CHOIX_MULTIPLE, ECHELLE, DATE)
- options_reponse (JSON)
- est_obligatoire (BOOLEAN)
- ordre_affichage
- ponderation

### 17. EVALUATION (Evaluation)
- **id_evaluation** (PK)
- id_campagne (FK)
- id_employe_evalue (FK → User)
- id_evaluateur (FK → User)
- id_questionnaire (FK)
- statut (NON_COMMENCE, EN_COURS, TERMINEE)
- date_debut
- date_soumission
- score_total
- commentaires_generaux

### 18. REPONSE (Answer)
- **id_reponse** (PK)
- id_evaluation (FK)
- id_question (FK)
- valeur_reponse (TEXT)
- score
- date_reponse

### 19. NOTIFICATION (Notification)
- **id_notification** (PK)
- id_utilisateur_destinataire (FK)
- type (EMAIL, IN_APP, SMS)
- categorie (DEMANDE_ABSENCE, VALIDATION, EVALUATION, SYSTEME)
- titre
- message
- lien_action
- est_lu (BOOLEAN)
- date_envoi
- date_lecture

### 20. CONFIGURATION_SYSTEME (SystemConfig)
- **id_config** (PK)
- cle (UNIQUE)
- valeur (JSON)
- description
- date_modification

### 21. LOG_AUDIT (AuditLog)
- **id_log** (PK)
- id_utilisateur (FK)
- action
- table_affectee
- id_enregistrement
- anciennes_valeurs (JSON)
- nouvelles_valeurs (JSON)
- adresse_ip
- user_agent
- date_action

## Relations (Cardinalités)

### Relations Utilisateur
- User (1) ↔ (0,1) UserProfile
- User (1) ↔ (0,N) EmergencyContact
- User (1) ↔ (0,N) UserPosition
- User (1) ↔ (0,N) UserRole
- User (1) ↔ (0,N) AbsenceRequest
- User (1) ↔ (0,N) Evaluation (en tant qu'évalué)
- User (1) ↔ (0,N) Evaluation (en tant qu'évaluateur)
- User (1) ↔ (0,N) Notification

### Relations Hiérarchiques
- User (1) ↔ (0,N) Hierarchy (en tant qu'employé)
- User (1) ↔ (0,N) Hierarchy (en tant que supérieur)
- User (1) ↔ (0,N) Hierarchy (en tant que directeur)

### Relations Absence
- AbsenceType (1) ↔ (0,N) AbsenceRequest
- AbsenceRequest (1) ↔ (3) RequestValidation (3 niveaux obligatoires)
- AbsenceRequest (1) ↔ (0,N) RequestHistory
- User (1) ↔ (0,N) LeaveBalance

### Relations Évaluation
- EvaluationCampaign (1) ↔ (1,N) Questionnaire
- Questionnaire (1) ↔ (1,N) Question
- EvaluationCampaign (1) ↔ (0,N) Evaluation
- Evaluation (1) ↔ (0,N) Answer
- Question (1) ↔ (0,N) Answer

## Contraintes d'Intégrité

1. **Contraintes de domaine**
   - Tous les emails doivent être valides
   - Les dates de fin doivent être >= dates de début
   - Les scores doivent être entre 0 et la pondération max
   - Les numéros de téléphone doivent être au format ivoirien

2. **Contraintes référentielles**
   - CASCADE DELETE pour les profils et contacts d'urgence
   - RESTRICT DELETE pour les utilisateurs avec des demandes
   - SET NULL pour les managers qui quittent

3. **Contraintes métier**
   - Un utilisateur ne peut avoir qu'un seul poste actuel
   - Une demande nécessite 3 validations dans l'ordre
   - Les dates de congé ne peuvent pas chevaucher
   - Le solde de congé ne peut être négatif

## Index Recommandés

```sql
-- Performance indexes
CREATE INDEX idx_user_email ON User(email);
CREATE INDEX idx_user_matricule ON User(matricule);
CREATE INDEX idx_absence_statut ON AbsenceRequest(statut_global);
CREATE INDEX idx_absence_dates ON AbsenceRequest(date_debut, date_fin);
CREATE INDEX idx_validation_niveau ON RequestValidation(niveau_validation, statut);
CREATE INDEX idx_notification_user ON Notification(id_utilisateur_destinataire, est_lu);
CREATE INDEX idx_evaluation_campagne ON Evaluation(id_campagne, statut);
CREATE INDEX idx_hierarchy_actuel ON Hierarchy(est_actuel);
```

## Schéma MLD (Merise)

```
UTILISATEUR (#id_utilisateur, matricule, email, mot_de_passe_hash, nom, prenoms, ...)
PROFIL_COMPLEMENTAIRE (#id_profil, →id_utilisateur, numero_cnps, diplomes, ...)
CONTACT_URGENCE (#id_contact, →id_utilisateur, nom, prenom, lien_filiation, ...)
POSTE (#id_poste, nom_poste, description, departement, service, niveau_hierarchique)
AFFECTATION_POSTE (#id_affectation, →id_utilisateur, →id_poste, date_debut, date_fin, est_actuel)
ROLE (#id_role, nom_role, description, permissions)
UTILISATEUR_ROLE (#id_utilisateur_role, →id_utilisateur, →id_role, date_attribution, est_actif)
HIERARCHIE (#id_hierarchie, →id_employe, →id_superieur_direct, →id_directeur_departement, date_debut, date_fin, est_actuel)
TYPE_ABSENCE (#id_type_absence, code, libelle, description, necessite_justificatif, deduit_salaire)
DEMANDE_ABSENCE (#id_demande, →id_utilisateur, →id_type_absence, numero_demande, date_debut, date_fin, statut_global, ...)
VALIDATION_DEMANDE (#id_validation, →id_demande, →id_validateur, niveau_validation, role_validateur, statut, ...)
HISTORIQUE_DEMANDE (#id_historique, →id_demande, →id_utilisateur, action, ancien_statut, nouveau_statut, ...)
SOLDE_CONGE (#id_solde, →id_utilisateur, annee, type_conge, jours_acquis, jours_pris, jours_restants)
CAMPAGNE_EVALUATION (#id_campagne, titre, description, type_periode, annee, periode, date_debut, date_fin, statut)
QUESTIONNAIRE (#id_questionnaire, →id_campagne, titre, description, type_evaluateur, ordre_affichage)
QUESTION (#id_question, →id_questionnaire, texte_question, type_reponse, options_reponse, ...)
EVALUATION (#id_evaluation, →id_campagne, →id_employe_evalue, →id_evaluateur, →id_questionnaire, statut, ...)
REPONSE (#id_reponse, →id_evaluation, →id_question, valeur_reponse, score, date_reponse)
NOTIFICATION (#id_notification, →id_utilisateur_destinataire, type, categorie, titre, message, est_lu, ...)
CONFIGURATION_SYSTEME (#id_config, cle, valeur, description)
LOG_AUDIT (#id_log, →id_utilisateur, action, table_affectee, anciennes_valeurs, nouvelles_valeurs, ...)
```

## Volumétrie Estimée (sur 5 ans)

- Utilisateurs: ~500
- Demandes d'absence: ~10,000/an
- Validations: ~30,000/an
- Évaluations: ~1,500/an
- Notifications: ~100,000/an
- Logs d'audit: ~500,000/an

## Stratégie de Sauvegarde

- Backup complet quotidien
- Backup incrémental toutes les 6h
- Rétention: 30 jours
- Archive annuelle



