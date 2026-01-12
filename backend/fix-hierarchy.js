// Script pour corriger et créer les hiérarchies manquantes
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function fixHierarchy() {
  console.log('\n🔧 CORRECTION DES HIÉRARCHIES\n');

  try {
    // 1. Créer tous les utilisateurs nécessaires
    const users = {
      admin: await ensureUser('admin@agroci.com', 'ADM001', 'KOFFI', 'PATRICK', 'admin123'),
      rh: await ensureUser('rh@agroci.com', 'RH001', 'KOUAME', 'MARIE', 'rh123'),
      directeur: await ensureUser('directeur@agroci.com', 'DIR001', 'YAO', 'JEAN', 'directeur123'),
      manager: await ensureUser('manager@agroci.com', 'MGR001', 'DIALLO', 'MAMADOU', 'manager123'),
      employe: await ensureUser('employe@agroci.com', 'EMP001', 'TRAORE', 'FATOU', 'employe123'),
    };

    // 2. Créer les rôles
    const roles = await ensureRoles();

    // 3. Attribuer les rôles
    await assignRole(users.admin, roles.ADMIN);
    await assignRole(users.rh, roles.RH);
    await assignRole(users.directeur, roles.DIRECTEUR);
    await assignRole(users.manager, roles.MANAGER);
    await assignRole(users.employe, roles.EMPLOYE);

    // 4. Créer les hiérarchies pour TOUS les utilisateurs
    console.log('\n📊 Création des hiérarchies...\n');

    // Pour l'employé : manager → directeur → RH
    await createHierarchy(users.employe, users.manager, users.directeur, 'Employé');

    // Pour le manager : directeur → directeur → RH (le manager se valide lui-même au niveau 1)
    await createHierarchy(users.manager, users.directeur, users.directeur, 'Manager');

    // Pour le directeur : RH → RH → RH
    await createHierarchy(users.directeur, users.rh, users.rh, 'Directeur');

    // Pour l'admin : RH → RH → RH (admin peut créer des demandes)
    await createHierarchy(users.admin, users.rh, users.rh, 'Admin');

    // Pour RH : auto-approbation (RH → RH → RH)
    await createHierarchy(users.rh, users.rh, users.rh, 'RH');

    // 5. Créer les soldes de congés
    console.log('\n💰 Création des soldes de congés...\n');
    const currentYear = new Date().getFullYear();

    for (const [key, user] of Object.entries(users)) {
      await ensureLeaveBalance(user, currentYear);
    }

    console.log('\n✅ HIÉRARCHIES CRÉÉES AVEC SUCCÈS!\n');
    console.log('╔════════════════════════════════════════════════════╗');
    console.log('║  Tous les utilisateurs peuvent maintenant         ║');
    console.log('║  créer des demandes d\'absence !                   ║');
    console.log('╚════════════════════════════════════════════════════╝\n');

  } catch (error) {
    console.error('❌ Erreur:', error.message);
    console.error(error);
  } finally {
    await prisma.$disconnect();
  }
}

async function ensureUser(email, matricule, nom, prenoms, password) {
  let user = await prisma.user.findUnique({ where: { email } });
  
  if (!user) {
    user = await prisma.user.create({
      data: {
        matricule,
        email,
        passwordHash: await bcrypt.hash(password, 10),
        nom,
        prenoms,
        statutCompte: 'ACTIF',
        premiereConnexion: false,
      },
    });
    console.log(`✅ Utilisateur créé: ${prenoms} ${nom}`);
  } else {
    console.log(`✓  Utilisateur existe: ${prenoms} ${nom}`);
  }
  
  return user;
}

async function ensureRoles() {
  const roleNames = ['ADMIN', 'RH', 'DIRECTEUR', 'MANAGER', 'EMPLOYE'];
  const roles = {};

  for (const roleName of roleNames) {
    let role = await prisma.role.findFirst({ where: { nomRole: roleName } });
    
    if (!role) {
      role = await prisma.role.create({
        data: { nomRole: roleName, description: roleName },
      });
    }
    
    roles[roleName] = role;
  }

  return roles;
}

async function assignRole(user, role) {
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
  }
}

async function createHierarchy(employe, superieur, directeur, label) {
  // Supprimer l'ancienne hiérarchie
  await prisma.hierarchy.updateMany({
    where: { employeId: employe.id },
    data: { estActuel: false },
  });

  // Créer la nouvelle
  await prisma.hierarchy.create({
    data: {
      employeId: employe.id,
      superieurDirectId: superieur.id,
      directeurDepartementId: directeur.id,
      estActuel: true,
    },
  });

  console.log(`  ✅ ${label}: ${employe.prenoms} → ${superieur.prenoms} → ${directeur.prenoms}`);
}

async function ensureLeaveBalance(user, annee) {
  const existing = await prisma.leaveBalance.findFirst({
    where: {
      userId: user.id,
      annee,
      typeConge: 'CONGE_ANNUEL',
    },
  });

  if (!existing) {
    await prisma.leaveBalance.create({
      data: {
        userId: user.id,
        annee,
        typeConge: 'CONGE_ANNUEL',
        joursAcquis: 21,
        joursPris: 0,
        joursRestants: 21,
        joursEnAttente: 0,
      },
    });
    console.log(`  ✅ Solde créé pour ${user.prenoms} ${user.nom}`);
  } else {
    console.log(`  ✓  Solde existe pour ${user.prenoms} ${user.nom}`);
  }
}

fixHierarchy();






