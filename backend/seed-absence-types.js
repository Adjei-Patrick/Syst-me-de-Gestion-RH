// Script pour créer les types d'absence par défaut
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function seedAbsenceTypes() {
  console.log('\n=== INSERTION DES TYPES D\'ABSENCE ===\n');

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
      code: 'CONGE_MATERNITE',
      libelle: 'Congé Maternité',
      description: 'Congé maternité réglementaire',
      necessiteJustificatif: true,
      deduitSalaire: false,
      nombreJoursMax: 98,
      couleurAffichage: '#E91E63',
      estActif: true,
    },
    {
      code: 'CONGE_PATERNITE',
      libelle: 'Congé Paternité',
      description: 'Congé paternité réglementaire',
      necessiteJustificatif: true,
      deduitSalaire: false,
      nombreJoursMax: 10,
      couleurAffichage: '#2196F3',
      estActif: true,
    },
    {
      code: 'CONGE_SANS_SOLDE',
      libelle: 'Congé Sans Solde',
      description: 'Congé exceptionnel non payé',
      necessiteJustificatif: true,
      deduitSalaire: true,
      nombreJoursMax: null,
      couleurAffichage: '#FF9800',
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
    {
      code: 'CONGE_DECES',
      libelle: 'Congé pour Décès',
      description: 'Absence suite au décès d\'un proche',
      necessiteJustificatif: true,
      deduitSalaire: false,
      nombreJoursMax: 5,
      couleurAffichage: '#607D8B',
      estActif: true,
    },
    {
      code: 'CONGE_FORMATION',
      libelle: 'Congé Formation',
      description: 'Absence pour formation professionnelle',
      necessiteJustificatif: true,
      deduitSalaire: false,
      nombreJoursMax: 30,
      couleurAffichage: '#00BCD4',
      estActif: true,
    },
  ];

  try {
    for (const type of absenceTypes) {
      // Vérifier si existe déjà
      const existing = await prisma.absenceType.findUnique({
        where: { code: type.code },
      });

      if (existing) {
        console.log(`✓ ${type.libelle} existe déjà`);
      } else {
        await prisma.absenceType.create({
          data: type,
        });
        console.log(`✅ ${type.libelle} créé`);
      }
    }

    console.log('\n========================================');
    console.log('  TYPES D\'ABSENCE CRÉÉS AVEC SUCCÈS');
    console.log('========================================\n');

    // Afficher le résumé
    const count = await prisma.absenceType.count();
    console.log(`Total de types d'absence: ${count}\n`);

  } catch (error) {
    console.error('❌ Erreur:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

seedAbsenceTypes();






