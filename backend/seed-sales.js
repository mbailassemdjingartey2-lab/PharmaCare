const sqlite3 = require('sqlite3').verbose();

const db = new sqlite3.Database('./pharmacy.db');

function seedSales() {
  db.serialize(() => {
    // Récupérer les IDs des médicaments et patients
    db.all('SELECT id FROM medicines LIMIT 5', [], (err, medicines) => {
      if (err) {
        console.error('Erreur récupération médicaments:', err);
        return;
      }

      db.all('SELECT id FROM patients LIMIT 5', [], (err, patients) => {
        if (err) {
          console.error('Erreur récupération patients:', err);
          return;
        }

        const sales = [
          { patient_id: patients[0]?.id || null, items: [{ medicine_id: medicines[0]?.id, quantity: 2, unit_price: 5.50 }, { medicine_id: medicines[1]?.id, quantity: 1, unit_price: 7.20 }], payment_method: 'cash', total_amount: 18.20 },
          { patient_id: patients[1]?.id || null, items: [{ medicine_id: medicines[2]?.id, quantity: 1, unit_price: 12.00 }], payment_method: 'card', total_amount: 12.00 },
          { patient_id: patients[2]?.id || null, items: [{ medicine_id: medicines[3]?.id, quantity: 3, unit_price: 8.50 }, { medicine_id: medicines[4]?.id, quantity: 1, unit_price: 9.90 }], payment_method: 'cash', total_amount: 35.40 },
          { patient_id: null, items: [{ medicine_id: medicines[5]?.id, quantity: 2, unit_price: 4.30 }], payment_method: 'cash', total_amount: 8.60 },
          { patient_id: patients[3]?.id || null, items: [{ medicine_id: medicines[0]?.id, quantity: 1, unit_price: 5.50 }, { medicine_id: medicines[6]?.id, quantity: 2, unit_price: 6.80 }], payment_method: 'check', total_amount: 19.10 },
        ];

        sales.forEach((sale, index) => {
          db.run(`INSERT INTO sales (patient_id, total_amount, payment_method) VALUES (?, ?, ?)`,
            [sale.patient_id, sale.total_amount, sale.payment_method],
            function(err) {
              if (err) {
                console.error('Erreur ajout vente:', err);
                return;
              }

              const saleId = this.lastID;
              console.log(`Vente ajoutée: ID ${saleId}`);

              sale.items.forEach(item => {
                if (item.medicine_id) {
                  const subtotal = item.quantity * item.unit_price;
                  db.run(`INSERT INTO sale_items (sale_id, medicine_id, quantity, unit_price, subtotal) VALUES (?, ?, ?, ?, ?)`,
                    [saleId, item.medicine_id, item.quantity, item.unit_price, subtotal],
                    (err) => {
                      if (err) console.error('Erreur ajout item vente:', err);
                    }
                  );

                  // Mettre à jour le stock
                  db.run('UPDATE medicines SET stock = stock - ? WHERE id = ?', [item.quantity, item.medicine_id]);
                }
              });
            }
          );
        });

        setTimeout(() => {
          console.log('Ventes de test ajoutées avec succès!');
          db.close();
        }, 1000);
      });
    });
  });
}

seedSales();
