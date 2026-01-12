-- CreateEnum
CREATE TYPE "Genre" AS ENUM ('HOMME', 'FEMME', 'AUTRE');

-- CreateEnum
CREATE TYPE "SituationMatrimoniale" AS ENUM ('CELIBATAIRE', 'MARIE', 'DIVORCE', 'VEUF', 'UNION_LIBRE');

-- CreateEnum
CREATE TYPE "StatutCompte" AS ENUM ('ACTIF', 'INACTIF', 'SUSPENDU', 'ARCHIVE');

-- CreateEnum
CREATE TYPE "TailleTeeShirt" AS ENUM ('XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL');

-- CreateEnum
CREATE TYPE "TypePieceIdentite" AS ENUM ('CNI', 'ATTESTATION', 'CARTE_RESIDENT', 'PASSEPORT');

-- CreateEnum
CREATE TYPE "RaisonCMU" AS ENUM ('ABSENCE_ENROLEMENT', 'EN_COURS_ENROLEMENT');

-- CreateEnum
CREATE TYPE "LienFiliation" AS ENUM ('PERE', 'MERE', 'CONJOINT', 'ENFANT', 'FRERE', 'SOEUR', 'AMI', 'AUTRE');

-- CreateEnum
CREATE TYPE "RoleType" AS ENUM ('EMPLOYE', 'MANAGER', 'DIRECTEUR', 'RH', 'ADMIN');

-- CreateEnum
CREATE TYPE "StatutDemande" AS ENUM ('BROUILLON', 'EN_ATTENTE', 'EN_COURS', 'APPROUVEE', 'REJETEE', 'ANNULEE');

-- CreateEnum
CREATE TYPE "StatutValidation" AS ENUM ('EN_ATTENTE', 'APPROUVE', 'REJETE', 'MODIF_DEMANDEE');

-- CreateEnum
CREATE TYPE "RoleValidateur" AS ENUM ('SUPERIEUR_HIERARCHIQUE', 'DIRECTEUR_DEPARTEMENT', 'RH');

-- CreateEnum
CREATE TYPE "ActionDemande" AS ENUM ('CREATION', 'SOUMISSION', 'APPROBATION', 'REJET', 'MODIFICATION', 'ANNULATION', 'DEMANDE_MODIFICATION');

-- CreateEnum
CREATE TYPE "TypePeriode" AS ENUM ('TRIMESTRIEL', 'SEMESTRIEL', 'ANNUEL');

-- CreateEnum
CREATE TYPE "StatutCampagne" AS ENUM ('PLANIFIEE', 'EN_COURS', 'CLOTUREE');

-- CreateEnum
CREATE TYPE "TypeEvaluateur" AS ENUM ('AUTO_EVALUATION', 'EVALUATION_MANAGER', 'EVALUATION_360');

-- CreateEnum
CREATE TYPE "TypeReponse" AS ENUM ('TEXTE', 'TEXTE_LONG', 'NOMBRE', 'CHOIX_UNIQUE', 'CHOIX_MULTIPLE', 'ECHELLE', 'DATE', 'BOOLEAN');

-- CreateEnum
CREATE TYPE "StatutEvaluation" AS ENUM ('NON_COMMENCE', 'EN_COURS', 'TERMINEE', 'VALIDEE');

-- CreateEnum
CREATE TYPE "TypeNotification" AS ENUM ('EMAIL', 'IN_APP', 'SMS', 'PUSH');

-- CreateEnum
CREATE TYPE "CategorieNotification" AS ENUM ('DEMANDE_ABSENCE', 'VALIDATION', 'EVALUATION', 'SYSTEME', 'RAPPEL');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "matricule" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT,
    "nom" TEXT NOT NULL,
    "prenoms" TEXT NOT NULL,
    "genre" "Genre",
    "dateNaissance" TIMESTAMP(3),
    "age" INTEGER,
    "lieuNaissance" TEXT,
    "nationalite" TEXT,
    "adresseGeographique" TEXT,
    "situationMatrimoniale" "SituationMatrimoniale",
    "nombreEnfants" INTEGER DEFAULT 0,
    "nombreEnfantsLegal" INTEGER DEFAULT 0,
    "photoProfile" TEXT,
    "statutCompte" "StatutCompte" NOT NULL DEFAULT 'ACTIF',
    "premiereConnexion" BOOLEAN NOT NULL DEFAULT true,
    "derniereMiseAJour" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastLoginAt" TIMESTAMP(3),

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_profiles" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "numeroCnps" TEXT,
    "diplomes" TEXT,
    "adresseMail" TEXT,
    "telPrincipal" TEXT NOT NULL,
    "telSecondaire" TEXT,
    "telOptionnel" TEXT,
    "nomBanque" TEXT,
    "numeroCompteBancaire" TEXT,
    "pointureChaussure" TEXT,
    "tailleTeeShirt" "TailleTeeShirt",
    "taillePantalon" TEXT,
    "naturePieceIdentite" "TypePieceIdentite",
    "numeroPieceIdentite" TEXT,
    "dateDelivrance" TIMESTAMP(3),
    "dateExpiration" TIMESTAMP(3),
    "paysDelivrance" TEXT,
    "pieceJointeIdentite" TEXT,
    "aNumeroCmu" BOOLEAN NOT NULL DEFAULT false,
    "raisonNumeroCmu" "RaisonCMU",
    "certificatResidence" TEXT,
    "dateCompletProfil" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_profiles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "emergency_contacts" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "prenom" TEXT NOT NULL,
    "lienFiliation" "LienFiliation" NOT NULL,
    "situationGeographique" TEXT NOT NULL,
    "quartier" TEXT,
    "numeroTelephone" TEXT NOT NULL,
    "ordrePriorite" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "emergency_contacts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "positions" (
    "id" TEXT NOT NULL,
    "nomPoste" TEXT NOT NULL,
    "description" TEXT,
    "departement" TEXT NOT NULL,
    "service" TEXT,
    "niveauHierarchique" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "positions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_positions" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "positionId" TEXT NOT NULL,
    "dateDebut" TIMESTAMP(3) NOT NULL,
    "dateFin" TIMESTAMP(3),
    "estActuel" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_positions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "roles" (
    "id" TEXT NOT NULL,
    "nomRole" "RoleType" NOT NULL,
    "description" TEXT,
    "permissions" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "roles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_roles" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "roleId" TEXT NOT NULL,
    "dateAttribution" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "estActif" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_roles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hierarchies" (
    "id" TEXT NOT NULL,
    "employeId" TEXT NOT NULL,
    "superieurDirectId" TEXT NOT NULL,
    "directeurDepartementId" TEXT NOT NULL,
    "dateDebut" TIMESTAMP(3) NOT NULL,
    "dateFin" TIMESTAMP(3),
    "estActuel" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "hierarchies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "absence_types" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "libelle" TEXT NOT NULL,
    "description" TEXT,
    "necessiteJustificatif" BOOLEAN NOT NULL DEFAULT false,
    "deduitSalaire" BOOLEAN NOT NULL DEFAULT false,
    "nombreJoursMax" INTEGER,
    "couleurAffichage" TEXT NOT NULL DEFAULT '#4CAF50',
    "estActif" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "absence_types_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "absence_requests" (
    "id" TEXT NOT NULL,
    "numeroDemande" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "typeAbsenceId" TEXT NOT NULL,
    "dateDebut" TIMESTAMP(3) NOT NULL,
    "heureDebut" TEXT,
    "dateFin" TIMESTAMP(3) NOT NULL,
    "heureFin" TEXT,
    "dureeJours" DOUBLE PRECISION NOT NULL,
    "dureeHeures" DOUBLE PRECISION,
    "motif" TEXT,
    "commentairesEmploye" TEXT,
    "fichiersJoints" JSONB,
    "statutGlobal" "StatutDemande" NOT NULL DEFAULT 'BROUILLON',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "absence_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "request_validations" (
    "id" TEXT NOT NULL,
    "demandeId" TEXT NOT NULL,
    "validateurId" TEXT NOT NULL,
    "niveauValidation" INTEGER NOT NULL,
    "roleValidateur" "RoleValidateur" NOT NULL,
    "statut" "StatutValidation" NOT NULL DEFAULT 'EN_ATTENTE',
    "commentaires" TEXT,
    "dateValidation" TIMESTAMP(3),
    "ordreValidation" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "request_validations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "request_histories" (
    "id" TEXT NOT NULL,
    "demandeId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "action" "ActionDemande" NOT NULL,
    "ancienStatut" "StatutDemande",
    "nouveauStatut" "StatutDemande",
    "commentaires" TEXT,
    "adresseIp" TEXT,
    "dateAction" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "request_histories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "leave_balances" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "annee" INTEGER NOT NULL,
    "typeConge" TEXT NOT NULL,
    "joursAcquis" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "joursPris" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "joursRestants" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "joursEnAttente" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "dateDerniereMaj" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "leave_balances_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "evaluation_campaigns" (
    "id" TEXT NOT NULL,
    "titre" TEXT NOT NULL,
    "description" TEXT,
    "typePeriode" "TypePeriode" NOT NULL,
    "annee" INTEGER NOT NULL,
    "periode" TEXT NOT NULL,
    "dateDebut" TIMESTAMP(3) NOT NULL,
    "dateFin" TIMESTAMP(3) NOT NULL,
    "statut" "StatutCampagne" NOT NULL DEFAULT 'PLANIFIEE',
    "cible" TEXT NOT NULL DEFAULT 'TOUS',
    "criteresCible" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "evaluation_campaigns_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "questionnaires" (
    "id" TEXT NOT NULL,
    "campagneId" TEXT NOT NULL,
    "titre" TEXT NOT NULL,
    "description" TEXT,
    "typeEvaluateur" "TypeEvaluateur" NOT NULL,
    "ordreAffichage" INTEGER NOT NULL DEFAULT 0,
    "estObligatoire" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "questionnaires_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "questions" (
    "id" TEXT NOT NULL,
    "questionnaireId" TEXT NOT NULL,
    "texteQuestion" TEXT NOT NULL,
    "typeReponse" "TypeReponse" NOT NULL,
    "optionsReponse" JSONB,
    "estObligatoire" BOOLEAN NOT NULL DEFAULT true,
    "ordreAffichage" INTEGER NOT NULL DEFAULT 0,
    "ponderation" DOUBLE PRECISION NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "questions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "evaluations" (
    "id" TEXT NOT NULL,
    "campagneId" TEXT NOT NULL,
    "employeEvalueId" TEXT NOT NULL,
    "evaluateurId" TEXT NOT NULL,
    "questionnaireId" TEXT NOT NULL,
    "statut" "StatutEvaluation" NOT NULL DEFAULT 'NON_COMMENCE',
    "dateDebut" TIMESTAMP(3),
    "dateSoumission" TIMESTAMP(3),
    "scoreTotal" DOUBLE PRECISION,
    "commentairesGeneraux" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "evaluations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "answers" (
    "id" TEXT NOT NULL,
    "evaluationId" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,
    "valeurReponse" TEXT NOT NULL,
    "score" DOUBLE PRECISION,
    "dateReponse" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "answers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notifications" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "type" "TypeNotification" NOT NULL,
    "categorie" "CategorieNotification" NOT NULL,
    "titre" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "lienAction" TEXT,
    "estLu" BOOLEAN NOT NULL DEFAULT false,
    "dateEnvoi" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "dateLecture" TIMESTAMP(3),
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "system_configs" (
    "id" TEXT NOT NULL,
    "cle" TEXT NOT NULL,
    "valeur" JSONB NOT NULL,
    "description" TEXT,
    "dateModification" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "system_configs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_logs" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "action" TEXT NOT NULL,
    "tableAffectee" TEXT NOT NULL,
    "idEnregistrement" TEXT NOT NULL,
    "anciennesValeurs" JSONB,
    "nouvellesValeurs" JSONB,
    "adresseIp" TEXT,
    "userAgent" TEXT,
    "dateAction" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_matricule_key" ON "users"("matricule");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "users_email_idx" ON "users"("email");

-- CreateIndex
CREATE INDEX "users_matricule_idx" ON "users"("matricule");

-- CreateIndex
CREATE UNIQUE INDEX "user_profiles_userId_key" ON "user_profiles"("userId");

-- CreateIndex
CREATE INDEX "emergency_contacts_userId_idx" ON "emergency_contacts"("userId");

-- CreateIndex
CREATE INDEX "user_positions_userId_estActuel_idx" ON "user_positions"("userId", "estActuel");

-- CreateIndex
CREATE UNIQUE INDEX "roles_nomRole_key" ON "roles"("nomRole");

-- CreateIndex
CREATE INDEX "user_roles_userId_estActif_idx" ON "user_roles"("userId", "estActif");

-- CreateIndex
CREATE UNIQUE INDEX "user_roles_userId_roleId_key" ON "user_roles"("userId", "roleId");

-- CreateIndex
CREATE INDEX "hierarchies_employeId_estActuel_idx" ON "hierarchies"("employeId", "estActuel");

-- CreateIndex
CREATE UNIQUE INDEX "absence_types_code_key" ON "absence_types"("code");

-- CreateIndex
CREATE UNIQUE INDEX "absence_requests_numeroDemande_key" ON "absence_requests"("numeroDemande");

-- CreateIndex
CREATE INDEX "absence_requests_userId_statutGlobal_idx" ON "absence_requests"("userId", "statutGlobal");

-- CreateIndex
CREATE INDEX "absence_requests_dateDebut_dateFin_idx" ON "absence_requests"("dateDebut", "dateFin");

-- CreateIndex
CREATE INDEX "request_validations_demandeId_niveauValidation_idx" ON "request_validations"("demandeId", "niveauValidation");

-- CreateIndex
CREATE INDEX "request_validations_validateurId_statut_idx" ON "request_validations"("validateurId", "statut");

-- CreateIndex
CREATE INDEX "request_histories_demandeId_idx" ON "request_histories"("demandeId");

-- CreateIndex
CREATE INDEX "leave_balances_userId_annee_idx" ON "leave_balances"("userId", "annee");

-- CreateIndex
CREATE UNIQUE INDEX "leave_balances_userId_annee_typeConge_key" ON "leave_balances"("userId", "annee", "typeConge");

-- CreateIndex
CREATE INDEX "evaluation_campaigns_statut_dateDebut_idx" ON "evaluation_campaigns"("statut", "dateDebut");

-- CreateIndex
CREATE INDEX "questionnaires_campagneId_idx" ON "questionnaires"("campagneId");

-- CreateIndex
CREATE INDEX "questions_questionnaireId_idx" ON "questions"("questionnaireId");

-- CreateIndex
CREATE INDEX "evaluations_campagneId_statut_idx" ON "evaluations"("campagneId", "statut");

-- CreateIndex
CREATE INDEX "evaluations_employeEvalueId_idx" ON "evaluations"("employeEvalueId");

-- CreateIndex
CREATE INDEX "answers_evaluationId_idx" ON "answers"("evaluationId");

-- CreateIndex
CREATE INDEX "notifications_userId_estLu_idx" ON "notifications"("userId", "estLu");

-- CreateIndex
CREATE INDEX "notifications_dateEnvoi_idx" ON "notifications"("dateEnvoi");

-- CreateIndex
CREATE UNIQUE INDEX "system_configs_cle_key" ON "system_configs"("cle");

-- CreateIndex
CREATE INDEX "audit_logs_userId_idx" ON "audit_logs"("userId");

-- CreateIndex
CREATE INDEX "audit_logs_tableAffectee_idEnregistrement_idx" ON "audit_logs"("tableAffectee", "idEnregistrement");

-- CreateIndex
CREATE INDEX "audit_logs_dateAction_idx" ON "audit_logs"("dateAction");

-- AddForeignKey
ALTER TABLE "user_profiles" ADD CONSTRAINT "user_profiles_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "emergency_contacts" ADD CONSTRAINT "emergency_contacts_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_positions" ADD CONSTRAINT "user_positions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_positions" ADD CONSTRAINT "user_positions_positionId_fkey" FOREIGN KEY ("positionId") REFERENCES "positions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_roles" ADD CONSTRAINT "user_roles_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_roles" ADD CONSTRAINT "user_roles_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES "roles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hierarchies" ADD CONSTRAINT "hierarchies_employeId_fkey" FOREIGN KEY ("employeId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hierarchies" ADD CONSTRAINT "hierarchies_superieurDirectId_fkey" FOREIGN KEY ("superieurDirectId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hierarchies" ADD CONSTRAINT "hierarchies_directeurDepartementId_fkey" FOREIGN KEY ("directeurDepartementId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "absence_requests" ADD CONSTRAINT "absence_requests_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "absence_requests" ADD CONSTRAINT "absence_requests_typeAbsenceId_fkey" FOREIGN KEY ("typeAbsenceId") REFERENCES "absence_types"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "request_validations" ADD CONSTRAINT "request_validations_demandeId_fkey" FOREIGN KEY ("demandeId") REFERENCES "absence_requests"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "request_validations" ADD CONSTRAINT "request_validations_validateurId_fkey" FOREIGN KEY ("validateurId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "request_histories" ADD CONSTRAINT "request_histories_demandeId_fkey" FOREIGN KEY ("demandeId") REFERENCES "absence_requests"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "request_histories" ADD CONSTRAINT "request_histories_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "leave_balances" ADD CONSTRAINT "leave_balances_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "questionnaires" ADD CONSTRAINT "questionnaires_campagneId_fkey" FOREIGN KEY ("campagneId") REFERENCES "evaluation_campaigns"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "questions" ADD CONSTRAINT "questions_questionnaireId_fkey" FOREIGN KEY ("questionnaireId") REFERENCES "questionnaires"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "evaluations" ADD CONSTRAINT "evaluations_campagneId_fkey" FOREIGN KEY ("campagneId") REFERENCES "evaluation_campaigns"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "evaluations" ADD CONSTRAINT "evaluations_employeEvalueId_fkey" FOREIGN KEY ("employeEvalueId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "evaluations" ADD CONSTRAINT "evaluations_evaluateurId_fkey" FOREIGN KEY ("evaluateurId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "evaluations" ADD CONSTRAINT "evaluations_questionnaireId_fkey" FOREIGN KEY ("questionnaireId") REFERENCES "questionnaires"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "answers" ADD CONSTRAINT "answers_evaluationId_fkey" FOREIGN KEY ("evaluationId") REFERENCES "evaluations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "answers" ADD CONSTRAINT "answers_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "questions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
