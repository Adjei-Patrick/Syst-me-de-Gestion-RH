/**
 * Script de diagnostic complet
 * Identifie tous les problèmes et affiche les logs détaillés
 */

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function diagnostic() {
  console.log('\n╔══════════════════════════════════════════════════════════╗');
  console.log('║     🔍 DIAGNOSTIC COMPLET - AGROCI RH                   ║');
  console.log('╚══════════════════════════════════════════════════════════╝\n');

  try {
    // TEST 1 : Connexion à la base de données
    console.log('📊 Test 1/6 : Connexion à la base de données...');
    await prisma.$connect();
    console.log('   ✅ Connexion réussie\n');

    // TEST 2 : Vérification des tables
    console.log('📊 Test 2/6 : Vérification des tables...');
    try {
      await prisma.role.findMany();
      console.log('   ✅ Table "roles" existe');
      await prisma.position.findMany();
      console.log('   ✅ Table "positions" existe');
      await prisma.user.findMany();
      console.log('   ✅ Table "users" existe');
      await prisma.hierarchy.findMany();
      console.log('   ✅ Table "hierarchies" existe\n');
    } catch (error) {
      console.log('   ❌ Erreur tables :', error.message);
      console.log('   🔧 Solution : Exécutez "npx prisma migrate dev"\n');
      return;
    }

    // TEST 3 : Comptage des données
    console.log('📊 Test 3/6 : Comptage des données...');
    const rolesCount = await prisma.role.count();
    const positionsCount = await prisma.position.count();
    const usersCount = await prisma.user.count();
    const hierarchyCount = await prisma.hierarchy.count();

    console.log(`   Rôles : ${rolesCount}`);
    console.log(`   Positions : ${positionsCount}`);
    console.log(`   Utilisateurs : ${usersCount}`);
    console.log(`   Hiérarchies : ${hierarchyCount}\n`);

    if (rolesCount === 0 || positionsCount === 0 || usersCount === 0) {
      console.log('   ⚠️  PROBLÈME IDENTIFIÉ : Base de données vide !');
      console.log('   🔧 Solution : Exécutez "node MIGRATION_COMPLETE.js"\n');
    }

    // TEST 4 : Vérification des rôles détaillés
    console.log('📊 Test 4/6 : Vérification des rôles...');
    if (rolesCount > 0) {
      const roles = await prisma.role.findMany();
      roles.forEach(role => {
        console.log(`   ✓ ${role.nomRole} (ID: ${role.id.substring(0, 8)}...)`);
      });
      console.log();
    } else {
      console.log('   ❌ Aucun rôle trouvé\n');
    }

    // TEST 5 : Vérification des positions détaillées
    console.log('📊 Test 5/6 : Vérification des positions...');
    if (positionsCount > 0) {
      const positions = await prisma.position.findMany({ take: 5 });
      positions.forEach(pos => {
        console.log(`   ✓ ${pos.nomPoste} - ${pos.departement}`);
      });
      if (positionsCount > 5) {
        console.log(`   ... et ${positionsCount - 5} autres`);
      }
      console.log();
    } else {
      console.log('   ❌ Aucune position trouvée\n');
    }

    // TEST 6 : Vérification des utilisateurs détaillés
    console.log('📊 Test 6/6 : Vérification des utilisateurs...');
    if (usersCount > 0) {
      const users = await prisma.user.findMany({
        include: {
          roles: {
            include: { role: true },
            where: { estActif: true },
          },
        },
      });
      
      users.forEach(user => {
        const userRoles = user.roles.map(ur => ur.role.nomRole).join(', ');
        console.log(`   ✓ ${user.nom} ${user.prenoms} (${user.email}) - Rôles: ${userRoles}`);
      });
      console.log();
    } else {
      console.log('   ❌ Aucun utilisateur trouvé\n');
    }

    // RÉSUMÉ
    console.log('╔══════════════════════════════════════════════════════════╗');
    console.log('║                    RÉSUMÉ DU DIAGNOSTIC                  ║');
    console.log('╚══════════════════════════════════════════════════════════╝\n');

    if (rolesCount >= 5 && positionsCount >= 5 && usersCount >= 5 && hierarchyCount > 0) {
      console.log('✅ TOUT EST OK ! Les données sont présentes.\n');
      console.log('📝 SI LES DROPDOWNS SONT TOUJOURS VIDES :\n');
      console.log('   1. Vérifiez que vous êtes connecté en tant que RH ou Admin');
      console.log('   2. Ouvrez la console du navigateur (F12)');
      console.log('   3. Vérifiez les erreurs réseau dans l\'onglet "Network"');
      console.log('   4. Testez manuellement : http://localhost:5000/api/users/roles\n');
    } else {
      console.log('⚠️  PROBLÈME : Données manquantes ou incomplètes\n');
      console.log('🔧 SOLUTION RECOMMANDÉE :');
      console.log('   Exécutez la commande suivante pour créer toutes les données :\n');
      console.log('   node MIGRATION_COMPLETE.js\n');
      
      if (rolesCount === 0) console.log('   ❌ Rôles manquants');
      if (positionsCount === 0) console.log('   ❌ Positions manquantes');
      if (usersCount === 0) console.log('   ❌ Utilisateurs manquants');
      if (hierarchyCount === 0) console.log('   ❌ Hiérarchies manquantes');
      console.log();
    }

  } catch (error) {
    console.error('\n❌ ERREUR CRITIQUE :', error.message);
    console.error('\n📋 Détails de l\'erreur :');
    console.error(error);
    console.log('\n🔧 SOLUTIONS POSSIBLES :');
    console.log('   1. Vérifiez que PostgreSQL est démarré');
    console.log('   2. Vérifiez le fichier .env (DATABASE_URL)');
    console.log('   3. Exécutez "npx prisma migrate dev"');
    console.log('   4. Exécutez "npx prisma generate"\n');
  } finally {
    await prisma.$disconnect();
  }
}

diagnostic();

