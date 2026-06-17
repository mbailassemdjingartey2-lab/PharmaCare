const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');

const db = new sqlite3.Database('./pharmacy.db');

function seedDatabase() {
  db.serialize(() => {
    // Ajouter des médicaments
    const medicines = [
      { name: 'Paracétamol 500mg', description: 'Antalgique et antipyrétique', price: 5.50, stock: 100, category: 'Antalgique', expiry_date: '2025-12-31' },
      { name: 'Ibuprofène 400mg', description: 'Anti-inflammatoire', price: 7.20, stock: 75, category: 'Anti-inflammatoire', expiry_date: '2025-06-30' },
      { name: 'Amoxicilline 1g', description: 'Antibiotique', price: 12.00, stock: 50, category: 'Antibiotique', expiry_date: '2024-12-31' },
      { name: 'Doliprane 1000mg', description: 'Antalgique fort', price: 8.50, stock: 120, category: 'Antalgique', expiry_date: '2026-01-15' },
      { name: 'Voltarène 50mg', description: 'Anti-inflammatoire', price: 9.90, stock: 60, category: 'Anti-inflammatoire', expiry_date: '2025-08-20' },
      { name: 'Aspirine 100mg', description: 'Antalgique et anticoagulant', price: 4.30, stock: 200, category: 'Antalgique', expiry_date: '2026-03-10' },
      { name: 'Smecta', description: 'Anti-diarrhéique', price: 6.80, stock: 80, category: 'Digestif', expiry_date: '2025-10-25' },
      { name: 'Doliprane Enfant', description: 'Antalgique pour enfants', price: 7.00, stock: 90, category: 'Antalgique', expiry_date: '2025-11-30' },
    ];

    medicines.forEach(med => {
      db.run(`INSERT INTO medicines (name, description, price, stock, category, expiry_date) VALUES (?, ?, ?, ?, ?, ?)`,
        [med.name, med.description, med.price, med.stock, med.category, med.expiry_date],
        (err) => {
          if (err) console.error('Erreur ajout médicament:', err);
          else console.log(`Médicament ajouté: ${med.name}`);
        }
      );
    });

    // Ajouter des patients
    const patients = [
      { first_name: 'Jean', last_name: 'Dupont', email: 'jean.dupont@email.com', phone: '0612345678', address: '12 Rue de Paris, 75001 Paris', date_of_birth: '1980-05-15' },
      { first_name: 'Marie', last_name: 'Martin', email: 'marie.martin@email.com', phone: '0623456789', address: '45 Avenue des Champs, 75008 Paris', date_of_birth: '1985-08-22' },
      { first_name: 'Pierre', last_name: 'Bernard', email: 'pierre.bernard@email.com', phone: '0634567890', address: '8 Rue de la République, 69001 Lyon', date_of_birth: '1975-03-10' },
      { first_name: 'Sophie', last_name: 'Petit', email: 'sophie.petit@email.com', phone: '0645678901', address: '23 Boulevard Haussmann, 75009 Paris', date_of_birth: '1990-11-05' },
      { first_name: 'Luc', last_name: 'Dubois', email: 'luc.dubois@email.com', phone: '0656789012', address: '56 Rue Sainte-Catherine, 33000 Bordeaux', date_of_birth: '1982-07-18' },
    ];

    patients.forEach(patient => {
      db.run(`INSERT INTO patients (first_name, last_name, email, phone, address, date_of_birth) VALUES (?, ?, ?, ?, ?, ?)`,
        [patient.first_name, patient.last_name, patient.email, patient.phone, patient.address, patient.date_of_birth],
        (err) => {
          if (err) console.error('Erreur ajout patient:', err);
          else console.log(`Patient ajouté: ${patient.first_name} ${patient.last_name}`);
        }
      );
    });

    setTimeout(() => {
      console.log('Données de test ajoutées avec succès!');
      db.close();
    }, 1000);
  });
}

seedDatabase();
