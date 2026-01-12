/**
 * Script pour créer des hiérarchies manquantes pour les utilisateurs existants
 */

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function fixMissingHierarchies() {
  console.log('\n🔧 CORRECTION DES HIÉRARCHIES MANQUANTES...\n');

  try {
    // 1. Trouver tous les utilisateurs actifs
    const users = await prisma.user.findMany({
      where: {
        statutCompte: 'ACTIF',
      },
      select: {
        id: true,
        nom: true,
        prenoms: true,
        email: true,
      },
    });

    console.log(`📊 ${users.length} utilisateurs actifs trouvés`);

    // 2. Vérifier lesquels n'ont pas de hiérarchie
    let usersWithoutHierarchy = [];
    
    for (const user of users) {
      const hierarchy = await prisma.hierarchy.findFirst({
        where: {
          employeId: user.id,
          estActuel: true,
        },
      });

      if (!hierarchy) {
        usersWithoutHierarchy.push(user);
      }
    }

    console.log(`\n⚠️  ${usersWithoutHierarchy.length} utilisateur(s) SANS hiérarchie :\n`);

    if (usersWithoutHierarchy.length === 0) {
      console.log('✅ Tous les utilisateurs ont une hiérarchie configurée !\n');
      return;
    }

    // 3. Créer une hiérarchie vide pour chacun
    for (const user of usersWithoutHierarchy) {
      console.log(`   ℹ️  ${user.nom} ${user.prenoms} (${user.email})`);
      
      await prisma.hierarchy.create({
        data: {
          employeId: user.id,
          responsableServiceId: null,
          superieurDirectId: null,
          directeurDepartementId: null,
          dateDebut: new Date(),
          estActuel: true,
        },
      });
      
      console.log(`   ✅ Hiérarchie vide créée\n`);
    }

    console.log(`\n✅ ${usersWithoutHierarchy.length} hiérarchie(s) créée(s) !\n`);
    
    console.log('╔════════════════════════════════════════════════════════╗');
    console.log('║           ✅ CORRECTION TERMINÉE !                   ║');
    console.log('╚════════════════════════════════════════════════════════╝\n');
    
    console.log('📋 PROCHAINES ÉTAPES :');
    console.log('   1. Redémarrez le backend (Ctrl+C puis npm run dev)');
    console.log('   2. Ces utilisateurs peuvent maintenant soumettre des demandes');
    console.log('   3. Les demandes iront directement aux RH pour validation');
    console.log('   4. Vous pouvez configurer leur hiérarchie plus tard via la page RH\n');

  } catch (error) {
    console.error('\n❌ ERREUR :', error.message);
    console.error(error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

fixMissingHierarchies();

