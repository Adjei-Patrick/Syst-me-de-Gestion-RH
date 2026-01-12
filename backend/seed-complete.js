// Script complet pour initialiser toutes les données nécessaires
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function seedComplete() {
  console.log('\n╔════════════════════════════════════════════════════════╗');
  console.log('║     INITIALISATION COMPLÈTE DE LA BASE DE DONNÉES     ║');
  console.log('╚════════════════════════════════════════════════════════╝\n');

  try {
    // 1. CRÉER LES RÔLES
    console.log('📋 1. CRÉATION DES RÔLES...');
    const rolesData = [
      { nomRole: 'ADMIN', description: 'Administrateur système' },
      { nomRole: 'RH', description: 'Ressources Humaines' },
      { nomRole: 'DIRECTEUR', description: 'Directeur de département' },
      { nomRole: 'MANAGER', description: 'Manager / Supérieur hiérarchique' },
      { nomRole: 'EMPLOYE', description: 'Employé' },
    ];

    const roles = {};
    for (const roleData of rolesData) {
      let role = await prisma.role.findFirst({
        where: { nomRole: roleData.nomRole },
      });

      if (!role) {
        role = await prisma.role.create({ data: roleData });
        console.log(`  ✅ Rôle ${roleData.nomRole} créé`);
      } else {
        console.log(`  ✓  Rôle ${roleData.nomRole} existe déjà`);
      }
      roles[roleData.nomRole] = role;
    }

    // 2. CRÉER LES UTILISATEURS
    console.log('\n👥 2. CRÉATION DES UTILISATEURS...');
    
    // Admin
    let admin = await prisma.user.findUnique({
      where: { email: 'admin@agroci.com' },
    });
    if (!admin) {
      admin = await prisma.user.create({
        data: {
          matricule: 'ADM001',
          email: 'admin@agroci.com',
          passwordHash: await bcrypt.hash('admin123', 10),
          nom: 'KOFFI',
          prenoms: 'PATRICK',
          statutCompte: 'ACTIF',
          premiereConnexion: false,
        },
      });
      console.log('  ✅ Admin créé');
    } else {
      console.log('  ✓  Admin existe déjà');
    }

    // RH
    let rh = await prisma.user.findUnique({
      where: { email: 'rh@agroci.com' },
    });
    if (!rh) {
      rh = await prisma.user.create({
        data: {
          matricule: 'RH001',
          email: 'rh@agroci.com',
          passwordHash: await bcrypt.hash('rh123', 10),
          nom: 'KOUAME',
          prenoms: 'MARIE',
          statutCompte: 'ACTIF',
          premiereConnexion: false,
        },
      });
      console.log('  ✅ RH créé');
    } else {
      console.log('  ✓  RH existe déjà');
    }

    // Directeur
    let directeur = await prisma.user.findUnique({
      where: { email: 'directeur@agroci.com' },
    });
    if (!directeur) {
      directeur = await prisma.user.create({
        data: {
          matricule: 'DIR001',
          email: 'directeur@agroci.com',
          passwordHash: await bcrypt.hash('directeur123', 10),
          nom: 'YAO',
          prenoms: 'JEAN',
          statutCompte: 'ACTIF',
          premiereConnexion: false,
        },
      });
      console.log('  ✅ Directeur créé');
    } else {
      console.log('  ✓  Directeur existe déjà');
    }

    // Manager
    let manager = await prisma.user.findUnique({
      where: { email: 'manager@agroci.com' },
    });
    if (!manager) {
      manager = await prisma.user.create({
        data: {
          matricule: 'MGR001',
          email: 'manager@agroci.com',
          passwordHash: await bcrypt.hash('manager123', 10),
          nom: 'DIALLO',
          prenoms: 'MAMADOU',
          statutCompte: 'ACTIF',
          premiereConnexion: false,
        },
      });
      console.log('  ✅ Manager créé');
    } else {
      console.log('  ✓  Manager existe déjà');
    }

    // Employé
    let employe = await prisma.user.findUnique({
      where: { email: 'employe@agroci.com' },
    });
    if (!employe) {
      employe = await prisma.user.create({
        data: {
          matricule: 'EMP001',
          email: 'employe@agroci.com',
          passwordHash: await bcrypt.hash('employe123', 10),
          nom: 'TRAORE',
          prenoms: 'FATOU',
          statutCompte: 'ACTIF',
          premiereConnexion: false,
        },
      });
      console.log('  ✅ Employé créé');
    } else {
      console.log('  ✓  Employé existe déjà');
    }

    // 3. ATTRIBUER LES RÔLES
    console.log('\n🔐 3. ATTRIBUTION DES RÔLES...');
    
    const userRoles = [
      { user: admin, role: roles.ADMIN },
      { user: rh, role: roles.RH },
      { user: directeur, role: roles.DIRECTEUR },
      { user: manager, role: roles.MANAGER },
      { user: employe, role: roles.EMPLOYE },
    ];

    for (const { user, role } of userRoles) {
      const existing = await prisma.userRole.findFirst({
        where: { userId: user.id, roleId: role.id },
      });

      if (!existing) {
        await prisma.userRole.create({
          data: {
            userId: user.id,
            roleId: role.id,
            estActif: true,
          },
        });
        console.log(`  ✅ Rôle ${role.nomRole} attribué à ${user.prenoms} ${user.nom}`);
      } else {
        console.log(`  ✓  Rôle ${role.nomRole} déjà attribué à ${user.prenoms} ${user.nom}`);
      }
    }

    // 4. CRÉER LA HIÉRARCHIE
    console.log('\n🏢 4. CONFIGURATION DE LA HIÉRARCHIE...');
    
    const hierarchyExists = await prisma.hierarchy.findFirst({
      where: { employeId: employe.id, estActuel: true },
    });

    if (!hierarchyExists) {
      await prisma.hierarchy.create({
        data: {
          employeId: employe.id,
          superieurDirectId: manager.id,
          directeurDepartementId: directeur.id,
          dateDebut: new Date(),
          estActuel: true,
        },
      });
      console.log(`  ✅ Hiérarchie créée pour ${employe.prenoms} ${employe.nom}`);
      console.log(`     - Supérieur direct: ${manager.prenoms} ${manager.nom}`);
      console.log(`     - Directeur: ${directeur.prenoms} ${directeur.nom}`);
    } else {
      console.log(`  ✓  Hiérarchie déjà configurée`);
    }

    // 5. CRÉER LES TYPES D'ABSENCE
    console.log('\n📅 5. CRÉATION DES TYPES D\'ABSENCE...');
    
    const absenceTypes = [
      {
        code: 'CONGE_ANNUEL',
        libelle: 'Congé Annuel',
        description: 'Congés payés annuels réglementaires',
        necessiteJustificatif: false,
        deduitSalaire: false,
        nombreJoursMax: 21,
        couleurAffichage: '#4CAF50',
        estActif: true,
      },
      {
        code: 'CONGE_MALADIE',
        libelle: 'Congé Maladie',
        description: 'Absence pour raisons médicales',
        necessiteJustificatif: true,
        deduitSalaire: false,
        nombreJoursMax: 90,
        couleurAffichage: '#F44336',
        estActif: true,
      },
      {
        code: 'PERMISSION',
        libelle: 'Permission',
        description: 'Autorisation d\'absence de courte durée',
        necessiteJustificatif: false,
        deduitSalaire: false,
        nombreJoursMax: 3,
        couleurAffichage: '#9C27B0',
        estActif: true,
      },
    ];

    for (const type of absenceTypes) {
      const existing = await prisma.absenceType.findUnique({
        where: { code: type.code },
      });

      if (!existing) {
        await prisma.absenceType.create({ data: type });
        console.log(`  ✅ ${type.libelle} créé`);
      } else {
        console.log(`  ✓  ${type.libelle} existe déjà`);
      }
    }

    // 6. CRÉER LES SOLDES DE CONGÉS
    console.log('\n💰 6. INITIALISATION DES SOLDES DE CONGÉS...');
    
    const users = [admin, rh, directeur, manager, employe];
    const currentYear = new Date().getFullYear();

    for (const user of users) {
      const balanceExists = await prisma.leaveBalance.findFirst({
        where: {
          userId: user.id,
          annee: currentYear,
          typeConge: 'CONGE_ANNUEL',
        },
      });

      if (!balanceExists) {
        await prisma.leaveBalance.create({
          data: {
            userId: user.id,
            annee: currentYear,
            typeConge: 'CONGE_ANNUEL',
            joursAcquis: 21,
            joursPris: 0,
            joursRestants: 21,
            joursEnAttente: 0,
          },
        });
        console.log(`  ✅ Solde créé pour ${user.prenoms} ${user.nom} (21 jours)`);
      } else {
        console.log(`  ✓  Solde existe pour ${user.prenoms} ${user.nom}`);
      }
    }

    // RÉSUMÉ FINAL
    console.log('\n╔════════════════════════════════════════════════════════╗');
    console.log('║              INITIALISATION TERMINÉE ! ✅              ║');
    console.log('╚════════════════════════════════════════════════════════╝\n');

    console.log('📊 RÉCAPITULATIF:\n');
    console.log('┌────────────────────────────────────────────────────────┐');
    console.log('│ COMPTES CRÉÉS:                                         │');
    console.log('├────────────────────────────────────────────────────────┤');
    console.log('│ ADMIN      → admin@agroci.com      / admin123          │');
    console.log('│ RH         → rh@agroci.com         / rh123             │');
    console.log('│ DIRECTEUR  → directeur@agroci.com  / directeur123      │');
    console.log('│ MANAGER    → manager@agroci.com    / manager123        │');
    console.log('│ EMPLOYE    → employe@agroci.com    / employe123        │');
    console.log('└────────────────────────────────────────────────────────┘\n');

    console.log('📋 WORKFLOW DE VALIDATION:');
    console.log('  EMPLOYE → MANAGER → DIRECTEUR → RH ✅\n');

    console.log('🎯 VOUS POUVEZ MAINTENANT:');
    console.log('  1. Vous connecter avec n\'importe quel compte');
    console.log('  2. Créer une demande d\'absence (employe)');
    console.log('  3. Valider la demande (manager → directeur → rh)');
    console.log('  4. Voir les statistiques et rapports\n');

  } catch (error) {
    console.error('\n❌ ERREUR:', error.message);
    console.error(error);
  } finally {
    await prisma.$disconnect();
  }
}

seedComplete();


