/**
 * Script de migration et seeding complet
 * Crée toutes les données nécessaires pour le bon fonctionnement de l'application
 */

const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('\n🚀 Démarrage de la migration complète...\n');

  try {
    // 1. CRÉATION DES RÔLES
    console.log('📋 Étape 1/7 : Création des rôles...');
    
    const roles = [
      { nomRole: 'ADMIN', description: 'Administrateur système avec tous les droits', permissions: {} },
      { nomRole: 'RH', description: 'Responsable Ressources Humaines', permissions: {} },
      { nomRole: 'DIRECTEUR', description: 'Directeur de département', permissions: {} },
      { nomRole: 'MANAGER', description: 'Manager d\'équipe', permissions: {} },
      { nomRole: 'EMPLOYE', description: 'Employé standard', permissions: {} },
    ];

    for (const role of roles) {
      await prisma.role.upsert({
        where: { nomRole: role.nomRole },
        update: {},
        create: role,
      });
      console.log(`   ✓ Rôle ${role.nomRole} créé`);
    }

    // 2. CRÉATION DES POSITIONS
    console.log('\n📋 Étape 2/7 : Création des positions...');
    
    const positions = [
      { nomPoste: 'Directeur Général', departement: 'Direction Générale', service: 'Direction', niveauHierarchique: 10 },
      { nomPoste: 'Directeur RH', departement: 'Ressources Humaines', service: 'RH', niveauHierarchique: 9 },
      { nomPoste: 'Directeur Commercial', departement: 'Direction Commerciale', service: 'Commerce', niveauHierarchique: 9 },
      { nomPoste: 'Directeur Technique', departement: 'Direction Technique', service: 'IT', niveauHierarchique: 9 },
      { nomPoste: 'Manager RH', departement: 'Ressources Humaines', service: 'RH', niveauHierarchique: 7 },
      { nomPoste: 'Manager Commercial', departement: 'Direction Commerciale', service: 'Ventes', niveauHierarchique: 7 },
      { nomPoste: 'Manager IT', departement: 'Direction Technique', service: 'Développement', niveauHierarchique: 7 },
      { nomPoste: 'Chargé RH', departement: 'Ressources Humaines', service: 'RH', niveauHierarchique: 5 },
      { nomPoste: 'Commercial', departement: 'Direction Commerciale', service: 'Ventes', niveauHierarchique: 4 },
      { nomPoste: 'Développeur', departement: 'Direction Technique', service: 'Développement', niveauHierarchique: 4 },
      { nomPoste: 'Assistant', departement: 'Administration', service: 'Support', niveauHierarchique: 3 },
    ];

    for (const position of positions) {
      try {
        await prisma.position.create({
          data: position,
        });
        console.log(`   ✓ Position ${position.nomPoste} créée`);
      } catch (error) {
        if (error.code === 'P2002') {
          console.log(`   → Position ${position.nomPoste} existe déjà`);
        } else {
          throw error;
        }
      }
    }

    // 3. CRÉATION DES TYPES D'ABSENCE
    console.log('\n📋 Étape 3/7 : Création des types d\'absence...');
    
    const absenceTypes = [
      { code: 'CONGE_ANNUEL', libelle: 'Congé annuel', deduitSalaire: false, couleurAffichage: '#3B82F6' },
      { code: 'CONGE_MALADIE', libelle: 'Congé maladie', deduitSalaire: false, necessiteJustificatif: true, couleurAffichage: '#EF4444' },
      { code: 'CONGE_MATERNITE', libelle: 'Congé maternité', deduitSalaire: false, nombreJoursMax: 98, couleurAffichage: '#EC4899' },
      { code: 'CONGE_PATERNITE', libelle: 'Congé paternité', deduitSalaire: false, nombreJoursMax: 10, couleurAffichage: '#8B5CF6' },
      { code: 'CONGE_SANS_SOLDE', libelle: 'Congé sans solde', deduitSalaire: true, couleurAffichage: '#6B7280' },
      { code: 'PERMISSION', libelle: 'Permission exceptionnelle', deduitSalaire: false, nombreJoursMax: 3, couleurAffichage: '#10B981' },
      { code: 'FORMATION', libelle: 'Formation professionnelle', deduitSalaire: false, couleurAffichage: '#F59E0B' },
    ];

    for (const type of absenceTypes) {
      await prisma.absenceType.upsert({
        where: { code: type.code },
        update: {},
        create: type,
      });
      console.log(`   ✓ Type ${type.libelle} créé`);
    }

    // 4. RÉCUPÉRATION DES IDs
    console.log('\n📋 Étape 4/7 : Récupération des IDs...');
    
    const adminRole = await prisma.role.findUnique({ where: { nomRole: 'ADMIN' } });
    const rhRole = await prisma.role.findUnique({ where: { nomRole: 'RH' } });
    const directeurRole = await prisma.role.findUnique({ where: { nomRole: 'DIRECTEUR' } });
    const managerRole = await prisma.role.findUnique({ where: { nomRole: 'MANAGER' } });
    const employeRole = await prisma.role.findUnique({ where: { nomRole: 'EMPLOYE' } });

    const dgPosition = await prisma.position.findFirst({ where: { nomPoste: 'Directeur Général' } });
    const drhPosition = await prisma.position.findFirst({ where: { nomPoste: 'Directeur RH' } });
    const managerRhPosition = await prisma.position.findFirst({ where: { nomPoste: 'Manager RH' } });
    const chargeRhPosition = await prisma.position.findFirst({ where: { nomPoste: 'Chargé RH' } });

    console.log('   ✓ IDs récupérés');

    // 5. CRÉATION DES UTILISATEURS
    console.log('\n📋 Étape 5/7 : Création des utilisateurs de test...');
    
    const passwordHash = await bcrypt.hash('Password123!', 10);

    // Admin
    const admin = await prisma.user.upsert({
      where: { email: 'admin@agroci.com' },
      update: {},
      create: {
        matricule: 'ADM001',
        email: 'admin@agroci.com',
        passwordHash,
        nom: 'ADMIN',
        prenoms: 'Super',
        statutCompte: 'ACTIF',
        premiereConnexion: false,
      },
    });
    await prisma.userRole.upsert({
      where: { userId_roleId: { userId: admin.id, roleId: adminRole.id } },
      update: { estActif: true },
      create: { userId: admin.id, roleId: adminRole.id, estActif: true },
    });
    if (dgPosition) {
      await prisma.userPosition.upsert({
        where: { userId_positionId: { userId: admin.id, positionId: dgPosition.id } },
        update: { estActuel: true },
        create: { userId: admin.id, positionId: dgPosition.id, dateDebut: new Date(), estActuel: true },
      });
    }
    console.log('   ✓ Admin créé : admin@agroci.com / Password123!');

    // RH
    const rh = await prisma.user.upsert({
      where: { email: 'rh@agroci.com' },
      update: {},
      create: {
        matricule: 'RH001',
        email: 'rh@agroci.com',
        passwordHash,
        nom: 'KOUAME',
        prenoms: 'Marie',
        statutCompte: 'ACTIF',
        premiereConnexion: false,
      },
    });
    await prisma.userRole.upsert({
      where: { userId_roleId: { userId: rh.id, roleId: rhRole.id } },
      update: { estActif: true },
      create: { userId: rh.id, roleId: rhRole.id, estActif: true },
    });
    if (drhPosition) {
      await prisma.userPosition.upsert({
        where: { userId_positionId: { userId: rh.id, positionId: drhPosition.id } },
        update: { estActuel: true },
        create: { userId: rh.id, positionId: drhPosition.id, dateDebut: new Date(), estActuel: true },
      });
    }
    console.log('   ✓ RH créé : rh@agroci.com / Password123!');

    // Directeur
    const directeur = await prisma.user.upsert({
      where: { email: 'directeur@agroci.com' },
      update: {},
      create: {
        matricule: 'DIR001',
        email: 'directeur@agroci.com',
        passwordHash,
        nom: 'YAO',
        prenoms: 'Kouadio',
        statutCompte: 'ACTIF',
        premiereConnexion: false,
      },
    });
    await prisma.userRole.upsert({
      where: { userId_roleId: { userId: directeur.id, roleId: directeurRole.id } },
      update: { estActif: true },
      create: { userId: directeur.id, roleId: directeurRole.id, estActif: true },
    });
    console.log('   ✓ Directeur créé : directeur@agroci.com / Password123!');

    // Manager
    const manager = await prisma.user.upsert({
      where: { email: 'manager@agroci.com' },
      update: {},
      create: {
        matricule: 'MGR001',
        email: 'manager@agroci.com',
        passwordHash,
        nom: 'TOURE',
        prenoms: 'Fatou',
        statutCompte: 'ACTIF',
        premiereConnexion: false,
      },
    });
    await prisma.userRole.upsert({
      where: { userId_roleId: { userId: manager.id, roleId: managerRole.id } },
      update: { estActif: true },
      create: { userId: manager.id, roleId: managerRole.id, estActif: true },
    });
    if (managerRhPosition) {
      await prisma.userPosition.upsert({
        where: { userId_positionId: { userId: manager.id, positionId: managerRhPosition.id } },
        update: { estActuel: true },
        create: { userId: manager.id, positionId: managerRhPosition.id, dateDebut: new Date(), estActuel: true },
      });
    }
    console.log('   ✓ Manager créé : manager@agroci.com / Password123!');

    // Employé
    const employe = await prisma.user.upsert({
      where: { email: 'employe@agroci.com' },
      update: {},
      create: {
        matricule: 'EMP001',
        email: 'employe@agroci.com',
        passwordHash,
        nom: 'KOFFI',
        prenoms: 'Aya',
        statutCompte: 'ACTIF',
        premiereConnexion: false,
      },
    });
    await prisma.userRole.upsert({
      where: { userId_roleId: { userId: employe.id, roleId: employeRole.id } },
      update: { estActif: true },
      create: { userId: employe.id, roleId: employeRole.id, estActif: true },
    });
    if (chargeRhPosition) {
      await prisma.userPosition.upsert({
        where: { userId_positionId: { userId: employe.id, positionId: chargeRhPosition.id } },
        update: { estActuel: true },
        create: { userId: employe.id, positionId: chargeRhPosition.id, dateDebut: new Date(), estActuel: true },
      });
    }
    console.log('   ✓ Employé créé : employe@agroci.com / Password123!');

    // 6. CRÉATION DE LA HIÉRARCHIE
    console.log('\n📋 Étape 6/7 : Création de la hiérarchie...');
    
    // Hiérarchie pour l'employé
    await prisma.hierarchy.upsert({
      where: { employeId_estActuel: { employeId: employe.id, estActuel: true } },
      update: {},
      create: {
        employeId: employe.id,
        responsableServiceId: manager.id,
        superieurDirectId: manager.id,
        directeurDepartementId: directeur.id,
        dateDebut: new Date(),
        estActuel: true,
      },
    });
    console.log('   ✓ Hiérarchie employé créée');

    // Hiérarchie pour le manager
    await prisma.hierarchy.upsert({
      where: { employeId_estActuel: { employeId: manager.id, estActuel: true } },
      update: {},
      create: {
        employeId: manager.id,
        superieurDirectId: directeur.id,
        directeurDepartementId: directeur.id,
        dateDebut: new Date(),
        estActuel: true,
      },
    });
    console.log('   ✓ Hiérarchie manager créée');

    // 7. CRÉATION DES SOLDES DE CONGÉS
    console.log('\n📋 Étape 7/7 : Création des soldes de congés...');
    
    const currentYear = new Date().getFullYear();
    const users = [admin, rh, directeur, manager, employe];

    for (const user of users) {
      await prisma.leaveBalance.upsert({
        where: {
          userId_annee_typeConge: {
            userId: user.id,
            annee: currentYear,
            typeConge: 'CONGE_ANNUEL',
          },
        },
        update: {},
        create: {
          userId: user.id,
          annee: currentYear,
          typeConge: 'CONGE_ANNUEL',
          joursAcquis: 21,
          joursPris: 0,
          joursRestants: 21,
          joursEnAttente: 0,
        },
      });
    }
    console.log('   ✓ Soldes de congés créés pour tous les utilisateurs');

    console.log('\n✅ Migration complète terminée avec succès !\n');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📊 RÉSUMÉ');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    const rolesCount = await prisma.role.count();
    const positionsCount = await prisma.position.count();
    const usersCount = await prisma.user.count();
    const absenceTypesCount = await prisma.absenceType.count();
    
    console.log(`✓ Rôles : ${rolesCount}`);
    console.log(`✓ Positions : ${positionsCount}`);
    console.log(`✓ Utilisateurs : ${usersCount}`);
    console.log(`✓ Types d'absence : ${absenceTypesCount}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    
    console.log('🔑 COMPTES DE TEST :');
    console.log('   • Admin : admin@agroci.com / Password123!');
    console.log('   • RH : rh@agroci.com / Password123!');
    console.log('   • Directeur : directeur@agroci.com / Password123!');
    console.log('   • Manager : manager@agroci.com / Password123!');
    console.log('   • Employé : employe@agroci.com / Password123!\n');

  } catch (error) {
    console.error('\n❌ Erreur lors de la migration :', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();

