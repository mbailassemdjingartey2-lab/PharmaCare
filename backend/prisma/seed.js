const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Début du seed...');

  // Créer les utilisateurs avec différents rôles
  const adminPassword = await bcrypt.hashSync('admin123', 10);
  const pharmacienPassword = await bcrypt.hashSync('pharma123', 10);
  const caissierPassword = await bcrypt.hashSync('caisse123', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@pharmacare.com' },
    update: {},
    create: {
      nom: 'Administrateur',
      email: 'admin@pharmacare.com',
      password: adminPassword,
      role: 'admin'
    }
  });

  const pharmacien = await prisma.user.upsert({
    where: { email: 'pharmacien@pharmacare.com' },
    update: {},
    create: {
      nom: 'Jean Pharmacien',
      email: 'pharmacien@pharmacare.com',
      password: pharmacienPassword,
      role: 'pharmacien'
    }
  });

  const caissier = await prisma.user.upsert({
    where: { email: 'caissier@pharmacare.com' },
    update: {},
    create: {
      nom: 'Marie Caissière',
      email: 'caissier@pharmacare.com',
      password: caissierPassword,
      role: 'caissier'
    }
  });

  console.log('Utilisateurs créés');

  // Créer les fournisseurs
  const fournisseurs = await Promise.all([
    prisma.fournisseur.upsert({
      where: { id: 1 },
      update: {},
      create: {
        nom: 'Sanofi Aventis',
        telephone: '0123456789',
        adresse: '123 Avenue de Paris, 75001 Paris',
        email: 'contact@sanofi.com'
      }
    }),
    prisma.fournisseur.upsert({
      where: { id: 2 },
      update: {},
      create: {
        nom: 'Pfizer France',
        telephone: '0234567890',
        adresse: '45 Rue de Lyon, 69001 Lyon',
        email: 'contact@pfizer.fr'
      }
    }),
    prisma.fournisseur.upsert({
      where: { id: 3 },
      update: {},
      create: {
        nom: 'Bayer Pharma',
        telephone: '0345678901',
        adresse: '78 Boulevard Marseille, 13001 Marseille',
        email: 'contact@bayer.fr'
      }
    })
  ]);

  console.log('Fournisseurs créés');

  // Créer les médicaments
  const medicaments = await Promise.all([
    prisma.medicament.upsert({
      where: { codeBarres: '300000001' },
      update: {},
      create: {
        nom: 'Paracétamol 500mg',
        categorie: 'Antalgique',
        description: 'Antalgique et antipyrétique',
        prixAchat: 3.50,
        prixVente: 5.50,
        quantite: 100,
        dateExpiration: new Date('2025-12-31'),
        codeBarres: '300000001',
        fabricant: 'Sanofi Aventis'
      }
    }),
    prisma.medicament.upsert({
      where: { codeBarres: '300000002' },
      update: {},
      create: {
        nom: 'Ibuprofène 400mg',
        categorie: 'Anti-inflammatoire',
        description: 'Anti-inflammatoire non stéroïdien',
        prixAchat: 4.50,
        prixVente: 7.20,
        quantite: 75,
        dateExpiration: new Date('2025-06-30'),
        codeBarres: '300000002',
        fabricant: 'Pfizer France'
      }
    }),
    prisma.medicament.upsert({
      where: { codeBarres: '300000003' },
      update: {},
      create: {
        nom: 'Amoxicilline 1g',
        categorie: 'Antibiotique',
        description: 'Antibiotique à large spectre',
        prixAchat: 8.00,
        prixVente: 12.00,
        quantite: 50,
        dateExpiration: new Date('2024-12-31'),
        codeBarres: '300000003',
        fabricant: 'Bayer Pharma'
      }
    }),
    prisma.medicament.upsert({
      where: { codeBarres: '300000004' },
      update: {},
      create: {
        nom: 'Doliprane 1000mg',
        categorie: 'Antalgique',
        description: 'Antalgique fort',
        prixAchat: 5.50,
        prixVente: 8.50,
        quantite: 120,
        dateExpiration: new Date('2026-01-15'),
        codeBarres: '300000004',
        fabricant: 'Sanofi Aventis'
      }
    }),
    prisma.medicament.upsert({
      where: { codeBarres: '300000005' },
      update: {},
      create: {
        nom: 'Voltarène 50mg',
        categorie: 'Anti-inflammatoire',
        description: 'Anti-inflammatoire',
        prixAchat: 6.50,
        prixVente: 9.90,
        quantite: 60,
        dateExpiration: new Date('2025-08-20'),
        codeBarres: '300000005',
        fabricant: 'Pfizer France'
      }
    }),
    prisma.medicament.upsert({
      where: { codeBarres: '300000006' },
      update: {},
      create: {
        nom: 'Aspirine 100mg',
        categorie: 'Antalgique',
        description: 'Antalgique et anticoagulant',
        prixAchat: 2.80,
        prixVente: 4.30,
        quantite: 200,
        dateExpiration: new Date('2026-03-10'),
        codeBarres: '300000006',
        fabricant: 'Bayer Pharma'
      }
    }),
    prisma.medicament.upsert({
      where: { codeBarres: '300000007' },
      update: {},
      create: {
        nom: 'Smecta',
        categorie: 'Digestif',
        description: 'Anti-diarrhéique',
        prixAchat: 4.50,
        prixVente: 6.80,
        quantite: 5,
        dateExpiration: new Date('2025-10-25'),
        codeBarres: '300000007',
        fabricant: 'Sanofi Aventis'
      }
    }),
    prisma.medicament.upsert({
      where: { codeBarres: '300000008' },
      update: {},
      create: {
        nom: 'Doliprane Enfant',
        categorie: 'Antalgique',
        description: 'Antalgique pour enfants',
        prixAchat: 4.50,
        prixVente: 7.00,
        quantite: 90,
        dateExpiration: new Date('2025-11-30'),
        codeBarres: '300000008',
        fabricant: 'Sanofi Aventis'
      }
    })
  ]);

  console.log('Médicaments créés');

  // Créer les mouvements de stock initiaux
  for (const medicament of medicaments) {
    await prisma.stockMovement.create({
      data: {
        medicamentId: medicament.id,
        type: 'entree',
        quantite: medicament.quantite,
        motif: 'Stock initial'
      }
    });
  }

  console.log('Mouvements de stock créés');

  // Créer les clients
  const clients = await Promise.all([
    prisma.client.upsert({
      where: { id: 1 },
      update: {},
      create: {
        nom: 'Jean Dupont',
        telephone: '0612345678',
        email: 'jean.dupont@email.com',
        adresse: '12 Rue de Paris, 75001 Paris'
      }
    }),
    prisma.client.upsert({
      where: { id: 2 },
      update: {},
      create: {
        nom: 'Marie Martin',
        telephone: '0623456789',
        email: 'marie.martin@email.com',
        adresse: '45 Avenue des Champs, 75008 Paris'
      }
    }),
    prisma.client.upsert({
      where: { id: 3 },
      update: {},
      create: {
        nom: 'Pierre Bernard',
        telephone: '0634567890',
        email: 'pierre.bernard@email.com',
        adresse: '8 Rue de la République, 69001 Lyon'
      }
    }),
    prisma.client.upsert({
      where: { id: 4 },
      update: {},
      create: {
        nom: 'Sophie Petit',
        telephone: '0645678901',
        email: 'sophie.petit@email.com',
        adresse: '23 Boulevard Haussmann, 75009 Paris'
      }
    }),
    prisma.client.upsert({
      where: { id: 5 },
      update: {},
      create: {
        nom: 'Luc Dubois',
        telephone: '0656789012',
        email: 'luc.dubois@email.com',
        adresse: '56 Rue Sainte-Catherine, 33000 Bordeaux'
      }
    })
  ]);

  console.log('Clients créés');

  // Créer quelques ventes
  const vente1 = await prisma.vente.create({
    data: {
      montant: 18.20,
      clientId: clients[0].id,
      userId: caissier.id,
      modePaiement: 'cash',
      items: {
        create: [
          {
            medicamentId: medicaments[0].id,
            quantite: 2,
            prixUnitaire: 5.50,
            sousTotal: 11.00
          },
          {
            medicamentId: medicaments[1].id,
            quantite: 1,
            prixUnitaire: 7.20,
            sousTotal: 7.20
          }
        ]
      }
    }
  });

  const vente2 = await prisma.vente.create({
    data: {
      montant: 12.00,
      clientId: clients[1].id,
      userId: caissier.id,
      modePaiement: 'card',
      items: {
        create: [
          {
            medicamentId: medicaments[2].id,
            quantite: 1,
            prixUnitaire: 12.00,
            sousTotal: 12.00
          }
        ]
      }
    }
  });

  const vente3 = await prisma.vente.create({
    data: {
      montant: 35.40,
      clientId: clients[2].id,
      userId: caissier.id,
      modePaiement: 'cash',
      items: {
        create: [
          {
            medicamentId: medicaments[3].id,
            quantite: 3,
            prixUnitaire: 8.50,
            sousTotal: 25.50
          },
          {
            medicamentId: medicaments[4].id,
            quantite: 1,
            prixUnitaire: 9.90,
            sousTotal: 9.90
          }
        ]
      }
    }
  });

  console.log('Ventes créées');

  // Créer les mouvements de stock pour les ventes
  await prisma.stockMovement.create({
    data: {
      medicamentId: medicaments[0].id,
      type: 'sortie',
      quantite: 2,
      motif: `Vente #${vente1.id}`
    }
  });

  await prisma.stockMovement.create({
    data: {
      medicamentId: medicaments[1].id,
      type: 'sortie',
      quantite: 1,
      motif: `Vente #${vente1.id}`
    }
  });

  await prisma.stockMovement.create({
    data: {
      medicamentId: medicaments[2].id,
      type: 'sortie',
      quantite: 1,
      motif: `Vente #${vente2.id}`
    }
  });

  await prisma.stockMovement.create({
    data: {
      medicamentId: medicaments[3].id,
      type: 'sortie',
      quantite: 3,
      motif: `Vente #${vente3.id}`
    }
  });

  await prisma.stockMovement.create({
    data: {
      medicamentId: medicaments[4].id,
      type: 'sortie',
      quantite: 1,
      motif: `Vente #${vente3.id}`
    }
  });

  console.log('Seed terminé avec succès!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
