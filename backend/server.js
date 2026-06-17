const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Base de données SQLite
const db = new sqlite3.Database('./pharmacy.db', (err) => {
  if (err) {
    console.error('Erreur de connexion à la base de données:', err);
  } else {
    console.log('Connecté à la base de données SQLite');
    initializeDatabase();
  }
});

// Initialisation de la base de données
function initializeDatabase() {
  db.serialize(() => {
    // Table utilisateurs
    db.run(`CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT DEFAULT 'user',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Table médicaments
    db.run(`CREATE TABLE IF NOT EXISTS medicines (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      price REAL NOT NULL,
      stock INTEGER NOT NULL,
      category TEXT,
      expiry_date DATE,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Table patients
    db.run(`CREATE TABLE IF NOT EXISTS patients (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      first_name TEXT NOT NULL,
      last_name TEXT NOT NULL,
      email TEXT,
      phone TEXT,
      address TEXT,
      date_of_birth DATE,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Table ventes
    db.run(`CREATE TABLE IF NOT EXISTS sales (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      patient_id INTEGER,
      total_amount REAL NOT NULL,
      payment_method TEXT,
      sale_date DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (patient_id) REFERENCES patients(id)
    )`);

    // Table détails de vente
    db.run(`CREATE TABLE IF NOT EXISTS sale_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sale_id INTEGER NOT NULL,
      medicine_id INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      unit_price REAL NOT NULL,
      subtotal REAL NOT NULL,
      FOREIGN KEY (sale_id) REFERENCES sales(id),
      FOREIGN KEY (medicine_id) REFERENCES medicines(id)
    )`);

    // Créer un utilisateur admin par défaut
    const hashedPassword = bcrypt.hashSync('admin123', 10);
    db.run(`INSERT OR IGNORE INTO users (username, password, role) VALUES (?, ?, ?)`,
      ['admin', hashedPassword, 'admin'], (err) => {
        if (err) {
          console.error('Erreur lors de la création de l\'utilisateur admin:', err);
        } else {
          console.log('Utilisateur admin créé ou existe déjà');
        }
      });
  });
}

// Routes API

// Authentification
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;
  
  db.get('SELECT * FROM users WHERE username = ?', [username], (err, user) => {
    if (err) {
      return res.status(500).json({ error: 'Erreur serveur' });
    }
    
    if (!user || !bcrypt.compareSync(password, user.password)) {
      return res.status(401).json({ error: 'Identifiants invalides' });
    }
    
    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET || 'secret', {
      expiresIn: '24h'
    });
    
    res.json({ token, user: { id: user.id, username: user.username, role: user.role } });
  });
});

// Middleware d'authentification
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) {
    return res.sendStatus(401);
  }
  
  jwt.verify(token, process.env.JWT_SECRET || 'secret', (err, user) => {
    if (err) {
      return res.sendStatus(403);
    }
    req.user = user;
    next();
  });
}

// Routes médicaments
app.get('/api/medicines', authenticateToken, (req, res) => {
  db.all('SELECT * FROM medicines ORDER BY name', [], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

app.post('/api/medicines', authenticateToken, (req, res) => {
  const { name, description, price, stock, category, expiry_date } = req.body;
  
  db.run(`INSERT INTO medicines (name, description, price, stock, category, expiry_date) 
    VALUES (?, ?, ?, ?, ?, ?)`,
    [name, description, price, stock, category, expiry_date],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({ id: this.lastID, name, description, price, stock, category, expiry_date });
    }
  );
});

app.put('/api/medicines/:id', authenticateToken, (req, res) => {
  const { name, description, price, stock, category, expiry_date } = req.body;
  const { id } = req.params;
  
  db.run(`UPDATE medicines SET name=?, description=?, price=?, stock=?, category=?, expiry_date=? 
    WHERE id=?`,
    [name, description, price, stock, category, expiry_date, id],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({ message: 'Médicament mis à jour' });
    }
  );
});

app.delete('/api/medicines/:id', authenticateToken, (req, res) => {
  const { id } = req.params;
  
  db.run('DELETE FROM medicines WHERE id=?', [id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ message: 'Médicament supprimé' });
  });
});

// Routes patients
app.get('/api/patients', authenticateToken, (req, res) => {
  db.all('SELECT * FROM patients ORDER BY last_name, first_name', [], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

app.post('/api/patients', authenticateToken, (req, res) => {
  const { first_name, last_name, email, phone, address, date_of_birth } = req.body;
  
  db.run(`INSERT INTO patients (first_name, last_name, email, phone, address, date_of_birth) 
    VALUES (?, ?, ?, ?, ?, ?)`,
    [first_name, last_name, email, phone, address, date_of_birth],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({ id: this.lastID, first_name, last_name, email, phone, address, date_of_birth });
    }
  );
});

app.put('/api/patients/:id', authenticateToken, (req, res) => {
  const { first_name, last_name, email, phone, address, date_of_birth } = req.body;
  const { id } = req.params;
  
  db.run(`UPDATE patients SET first_name=?, last_name=?, email=?, phone=?, address=?, date_of_birth=? 
    WHERE id=?`,
    [first_name, last_name, email, phone, address, date_of_birth, id],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({ message: 'Patient mis à jour' });
    }
  );
});

app.delete('/api/patients/:id', authenticateToken, (req, res) => {
  const { id } = req.params;
  
  db.run('DELETE FROM patients WHERE id=?', [id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ message: 'Patient supprimé' });
  });
});

// Routes ventes
app.get('/api/sales', authenticateToken, (req, res) => {
  db.all(`SELECT s.*, p.first_name, p.last_name 
    FROM sales s 
    LEFT JOIN patients p ON s.patient_id = p.id 
    ORDER BY s.sale_date DESC`, [], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

app.post('/api/sales', authenticateToken, (req, res) => {
  const { patient_id, items, payment_method } = req.body;
  const total_amount = items.reduce((sum, item) => sum + (item.quantity * item.unit_price), 0);
  
  db.run(`INSERT INTO sales (patient_id, total_amount, payment_method) VALUES (?, ?, ?)`,
    [patient_id, total_amount, payment_method],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      
      const saleId = this.lastID;
      
      // Insérer les articles de la vente
      const insertItem = db.prepare(`INSERT INTO sale_items (sale_id, medicine_id, quantity, unit_price, subtotal) 
        VALUES (?, ?, ?, ?, ?)`);
      
      items.forEach(item => {
        insertItem.run([saleId, item.medicine_id, item.quantity, item.unit_price, item.quantity * item.unit_price]);
        
        // Mettre à jour le stock
        db.run('UPDATE medicines SET stock = stock - ? WHERE id = ?', [item.quantity, item.medicine_id]);
      });
      
      insertItem.finalize();
      
      res.json({ id: saleId, total_amount, payment_method });
    }
  );
});

// Dashboard stats
app.get('/api/stats', authenticateToken, (req, res) => {
  db.all(`
    SELECT 
      (SELECT COUNT(*) FROM medicines) as total_medicines,
      (SELECT COUNT(*) FROM patients) as total_patients,
      (SELECT COUNT(*) FROM sales) as total_sales,
      (SELECT COALESCE(SUM(total_amount), 0) FROM sales) as total_revenue,
      (SELECT COALESCE(SUM(stock), 0) FROM medicines) as total_stock
  `, [], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows[0]);
  });
});

app.listen(PORT, () => {
  console.log(`Serveur démarré sur le port ${PORT}`);
});
