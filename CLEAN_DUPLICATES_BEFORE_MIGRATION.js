const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function cleanDuplicates() {
  console.log('🧹 Nettoyage des doublons avant migration...\n');

  try {
    // 1. Nettoyer les doublons dans positions (nomPoste + departement)
    console.log('📋 1. Nettoyage des positions en doublon...');
    const positions = await prisma.position.findMany({
      orderBy: { createdAt: 'asc' },
    });

    const positionMap = new Map();
    const duplicatePositions = [];

    for (const position of positions) {
      const key = `${position.nomPoste}-${position.departement}`;
      if (positionMap.has(key)) {
        duplicatePositions.push(position.id);
      } else {
        positionMap.set(key, position.id);
      }
    }

    if (duplicatePositions.length > 0) {
      console.log(`   Trouvé ${duplicatePositions.length} position(s) en doublon`);
      
      // Supprimer les user_positions liés aux positions dupliquées
      await prisma.userPosition.deleteMany({
        where: { positionId: { in: duplicatePositions } },
      });
      
      // Supprimer les positions dupliquées
      await prisma.position.deleteMany({
        where: { id: { in: duplicatePositions } },
      });
      
      console.log('   ✅ Positions en doublon supprimées');
    } else {
      console.log('   ✅ Aucun doublon trouvé');
    }

    // 2. Nettoyer les doublons dans user_positions (userId + positionId)
    console.log('\n📋 2. Nettoyage des user_positions en doublon...');
    const userPositions = await prisma.userPosition.findMany({
      orderBy: { dateDebut: 'asc' },
    });

    const userPositionMap = new Map();
    const duplicateUserPositions = [];

    for (const up of userPositions) {
      const key = `${up.userId}-${up.positionId}`;
      if (userPositionMap.has(key)) {
        duplicateUserPositions.push(up.id);
      } else {
        userPositionMap.set(key, up.id);
      }
    }

    if (duplicateUserPositions.length > 0) {
      console.log(`   Trouvé ${duplicateUserPositions.length} user_position(s) en doublon`);
      await prisma.userPosition.deleteMany({
        where: { id: { in: duplicateUserPositions } },
      });
      console.log('   ✅ User_positions en doublon supprimées');
    } else {
      console.log('   ✅ Aucun doublon trouvé');
    }

    // 3. Nettoyer les doublons dans hierarchies (employeId + estActuel=true)
    console.log('\n📋 3. Nettoyage des hierarchies en doublon...');
    const hierarchies = await prisma.hierarchy.findMany({
      where: { estActuel: true },
      orderBy: { dateDebut: 'asc' },
    });

    const hierarchyMap = new Map();
    const duplicateHierarchies = [];

    for (const hierarchy of hierarchies) {
      const key = hierarchy.employeId;
      if (hierarchyMap.has(key)) {
        duplicateHierarchies.push(hierarchy.id);
      } else {
        hierarchyMap.set(key, hierarchy.id);
      }
    }

    if (duplicateHierarchies.length > 0) {
      console.log(`   Trouvé ${duplicateHierarchies.length} hierarchie(s) en doublon (estActuel=true)`);
      
      // Marquer les doublons comme non actuels au lieu de les supprimer
      await prisma.hierarchy.updateMany({
        where: { id: { in: duplicateHierarchies } },
        data: { estActuel: false },
      });
      
      console.log('   ✅ Hierarchies en doublon marquées comme non actuelles');
    } else {
      console.log('   ✅ Aucun doublon trouvé');
    }

    console.log('\n✅ Nettoyage terminé avec succès !');
    console.log('\n🚀 Vous pouvez maintenant appliquer la migration :');
    console.log('   npx prisma migrate dev --name add_registration_request\n');

  } catch (error) {
    console.error('❌ Erreur lors du nettoyage :', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

cleanDuplicates();






