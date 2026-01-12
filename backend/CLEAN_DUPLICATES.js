/**
 * Script pour nettoyer les doublons dans la base de données
 */

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function cleanDuplicates() {
  console.log('\n🧹 Nettoyage des doublons...\n');

  try {
    // 1. Nettoyer les doublons dans Position
    console.log('📋 Étape 1/1 : Nettoyage des positions en doublon...');

    // Récupérer toutes les positions
    const allPositions = await prisma.position.findMany({
      orderBy: [{ nomPoste: 'asc' }, { createdAt: 'asc' }],
    });

    console.log(`   Total positions trouvées : ${allPositions.length}`);

    // Grouper par nomPoste + departement
    const grouped = new Map();
    const toDelete = [];

    for (const position of allPositions) {
      const key = `${position.nomPoste}|||${position.departement}`;
      
      if (grouped.has(key)) {
        // C'est un doublon, on le marque pour suppression
        toDelete.push(position.id);
        console.log(`   ❌ Doublon détecté : ${position.nomPoste} - ${position.departement} (ID: ${position.id.substring(0, 8)}...)`);
      } else {
        // Premier de ce type, on le garde
        grouped.set(key, position);
        console.log(`   ✓ Conservé : ${position.nomPoste} - ${position.departement}`);
      }
    }

    // Supprimer les doublons
    if (toDelete.length > 0) {
      console.log(`\n   🗑️  Suppression de ${toDelete.length} doublons...`);
      
      for (const id of toDelete) {
        await prisma.position.delete({ where: { id } });
      }
      
      console.log(`   ✅ ${toDelete.length} doublons supprimés !`);
    } else {
      console.log('\n   ✅ Aucun doublon trouvé !');
    }

    // Vérification finale
    const finalCount = await prisma.position.count();
    console.log(`\n   📊 Nombre final de positions : ${finalCount}`);

    console.log('\n✅ NETTOYAGE TERMINÉ !\n');

  } catch (error) {
    console.error('\n❌ ERREUR :', error.message);
    console.error(error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

cleanDuplicates();

