/**
 * Script de seeding simplifié - sans upsert complexe
 * Crée uniquement les données manquantes
 */

const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('\n🚀 Seeding simplifié...\n');

  try {
    // 1. RÔLES
    console.log('📋 Étape 1/5 : Vérification des rôles...');
    const rolesCount = await prisma.role.count();
    if (rolesCount < 5) {
      const roles = [
        { nomRole: 'ADMIN', description: 'Administrateur système' },
        { nomRole: 'RH', description: 'Ressources Humaines' },
        { nomRole: 'DIRECTEUR', description: 'Directeur' },
        { nomRole: 'MANAGER', description: 'Manager' },
        { nomRole: 'EMPLOYE', description: 'Employé' },
      ];
      
      for (const role of roles) {
        try {
          await prisma.role.create({ data: role });
          console.log(`   ✓ Rôle ${role.nomRole} créé`);
        } catch (e) {
          if (e.code === 'P2002') {
            console.log(`   → Rôle ${role.nomRole} existe déjà`);
          }
        }
      }
    } else {
      console.log(`   ✓ ${rolesCount} rôles déjà présents`);
    }

    // 2. POSITIONS
    console.log('\n📋 Étape 2/5 : Vérification des positions...');
    const positionsCount = await prisma.position.count();
    if (positionsCount < 5) {
      const positions = [
        { nomPoste: 'Directeur Général', departement: 'Direction Générale', service: 'Direction', niveauHierarchique: 10 },
        { nomPoste: 'Directeur RH', departement: 'Ressources Humaines', service: 'RH', niveauHierarchique: 9 },
        { nomPoste: 'Directeur Commercial', departement: 'Direction Commerciale', service: 'Commerce', niveauHierarchique: 9 },
        { nomPoste: 'Manager RH', departement: 'Ressources Humaines', service: 'RH', niveauHierarchique: 7 },
        { nomPoste: 'Manager Commercial', departement: 'Direction Commerciale', service: 'Ventes', niveauHierarchique: 7 },
        { nomPoste: 'Chargé RH', departement: 'Ressources Humaines', service: 'RH', niveauHierarchique: 5 },
        { nomPoste: 'Commercial', departement: 'Direction Commerciale', service: 'Ventes', niveauHierarchique: 4 },
        { nomPoste: 'Développeur', departement: 'Direction Technique', service: 'IT', niveauHierarchique: 4 },
      ];

      for (const position of positions) {
        try {
          await prisma.position.create({ data: position });
          console.log(`   ✓ Position ${position.nomPoste} créée`);
        } catch (e) {
          if (e.code === 'P2002') {
            console.log(`   → Position ${position.nomPoste} existe déjà`);
          }
        }
      }
    } else {
      console.log(`   ✓ ${positionsCount} positions déjà présentes`);
    }

    // 3. TYPES D'ABSENCE
    console.log('\n📋 Étape 3/5 : Vérification des types d\'absence...');
    const absenceTypesCount = await prisma.absenceType.count();
    if (absenceTypesCount < 5) {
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
        try {
          await prisma.absenceType.create({ data: type });
          console.log(`   ✓ Type ${type.libelle} créé`);
        } catch (e) {
          if (e.code === 'P2002') {
            console.log(`   → Type ${type.libelle} existe déjà`);
          }
        }
      }
    } else {
      console.log(`   ✓ ${absenceTypesCount} types d'absence déjà présents`);
    }

    // 4. VÉRIFICATION DES UTILISATEURS RH ET ADMIN
    console.log('\n📋 Étape 4/5 : Vérification des utilisateurs...');
    
    const adminRole = await prisma.role.findUnique({ where: { nomRole: 'ADMIN' } });
    const rhRole = await prisma.role.findUnique({ where: { nomRole: 'RH' } });
    const managerRole = await prisma.role.findUnique({ where: { nomRole: 'MANAGER' } });
    
    // Vérifier Admin
    let admin = await prisma.user.findUnique({ where: { email: 'admin@agroci.com' } });
    if (!admin) {
      const hashedPassword = await bcrypt.hash('Password123!', 10);
      admin = await prisma.user.create({
        data: {
          matricule: 'ADM001',
          email: 'admin@agroci.com',
          motDePasse: hashedPassword,
          nom: 'ADMIN',
          prenoms: 'Super',
          premiereConnexion: false,
          statutCompte: 'ACTIF',
        },
      });
      console.log('   ✓ Admin créé : admin@agroci.com / Password123!');
    } else {
      console.log('   → Admin existe déjà');
    }

    // Assigner le rôle Admin
    const existingAdminRole = await prisma.userRole.findFirst({
      where: { userId: admin.id, roleId: adminRole.id },
    });
    if (!existingAdminRole) {
      await prisma.userRole.create({
        data: { userId: admin.id, roleId: adminRole.id, estActif: true },
      });
      console.log('   ✓ Rôle ADMIN assigné');
    }

    // Vérifier RH
    let rh = await prisma.user.findUnique({ where: { email: 'rh@agroci.com' } });
    if (!rh) {
      const hashedPassword = await bcrypt.hash('Password123!', 10);
      rh = await prisma.user.create({
        data: {
          matricule: 'RH001',
          email: 'rh@agroci.com',
          motDePasse: hashedPassword,
          nom: 'RH',
          prenoms: 'Responsable',
          premiereConnexion: false,
          statutCompte: 'ACTIF',
        },
      });
      console.log('   ✓ RH créé : rh@agroci.com / Password123!');
    } else {
      console.log('   → RH existe déjà');
    }

    // Assigner le rôle RH
    const existingRhRole = await prisma.userRole.findFirst({
      where: { userId: rh.id, roleId: rhRole.id },
    });
    if (!existingRhRole) {
      await prisma.userRole.create({
        data: { userId: rh.id, roleId: rhRole.id, estActif: true },
      });
      console.log('   ✓ Rôle RH assigné');
    }

    // Vérifier Manager (pour la hiérarchie)
    let manager = await prisma.user.findUnique({ where: { email: 'manager@agroci.com' } });
    if (!manager) {
      const hashedPassword = await bcrypt.hash('Password123!', 10);
      manager = await prisma.user.create({
        data: {
          matricule: 'MGR001',
          email: 'manager@agroci.com',
          motDePasse: hashedPassword,
          nom: 'MANAGER',
          prenoms: 'Test',
          premiereConnexion: false,
          statutCompte: 'ACTIF',
        },
      });
      console.log('   ✓ Manager créé : manager@agroci.com / Password123!');
    } else {
      console.log('   → Manager existe déjà');
    }

    // Assigner le rôle Manager
    const existingManagerRole = await prisma.userRole.findFirst({
      where: { userId: manager.id, roleId: managerRole.id },
    });
    if (!existingManagerRole) {
      await prisma.userRole.create({
        data: { userId: manager.id, roleId: managerRole.id, estActif: true },
      });
      console.log('   ✓ Rôle MANAGER assigné');
    }

    // 5. VÉRIFICATION FINALE
    console.log('\n📋 Étape 5/5 : Vérification finale...');
    
    const finalRoles = await prisma.role.count();
    const finalPositions = await prisma.position.count();
    const finalAbsenceTypes = await prisma.absenceType.count();
    const finalUsers = await prisma.user.count();

    console.log(`   📊 Rôles : ${finalRoles}`);
    console.log(`   📊 Positions : ${finalPositions}`);
    console.log(`   📊 Types d'absence : ${finalAbsenceTypes}`);
    console.log(`   📊 Utilisateurs : ${finalUsers}`);

    console.log('\n✅ SEEDING TERMINÉ AVEC SUCCÈS !\n');
    console.log('📝 Comptes de test :');
    console.log('   Admin : admin@agroci.com / Password123!');
    console.log('   RH    : rh@agroci.com / Password123!');
    console.log('   Manager : manager@agroci.com / Password123!\n');

  } catch (error) {
    console.error('\n❌ ERREUR :', error.message);
    console.error(error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();

