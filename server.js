// server.js
const express = require('express');
const mysql = require('mysql');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Connexion à la base de données
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '', // Mets ton mot de passe MySQL ici si nécessaire
  database: 'ventes' // Assure-toi que cette base existe dans ton serveur MySQL
});

// Vérifie la connexion à la BDD
db.connect((err) => {
  if (err) {
    console.error('Erreur de connexion à la base de données :', err);
    process.exit(1);
  }
  console.log('Connexion à MySQL réussie.');

  // Créer la table s'il n'existe pas
  db.query(`
    CREATE TABLE IF NOT EXISTS produits (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255),
      price DECIMAL(10,2),
      description TEXT,
      category VARCHAR(255)
    )
  `, (err) => {
    if (err) {
      console.error('Erreur lors de la création de la table :', err);
      process.exit(1);
    }
    console.log('Table produits prête.');
  });
});

// Route pour ajouter un produit
app.post('/api/produits', (req, res) => {
  const { name, price, description, category } = req.body;

  if (!name || !price || !category) {
    return res.status(400).json({ error: 'Champs requis manquants' });
  }

  const sql = 'INSERT INTO produits (name, price, description, category) VALUES (?, ?, ?, ?)';
  db.query(sql, [name, price, description, category], (err, result) => {
    if (err) {
      console.error('Erreur lors de l’insertion :', err);
      return res.status(500).json({ error: 'Erreur serveur' });
    }

    res.status(200).json({
      id: result.insertId,
      name,
      price,
      description,
      category
    });
  });
});

// Route pour récupérer tous les produits
app.get('/api/produits', (req, res) => {
  const sql = 'SELECT * FROM produits';
  db.query(sql, (err, results) => {
    if (err) {
      console.error('Erreur lors de la récupération :', err);
      return res.status(500).json({ error: 'Erreur serveur' });
    }

    res.status(200).json(results);
  });
});

// Exemple en Express (Node.js)
app.get('/read/:id', (req, res) => {
    const id = req.params.id;
    const sql = "SELECT * FROM produits WHERE id = ?";
    
    db.query(sql, [id], (err, result) => {
      if (err) {
        return res.status(500).json("Erreur serveur : " + err.message);
      }
      if (result.length === 0) {
        return res.status(404).json("Produit non trouvé");
      }
      res.json(result);
    });
  });
  
  // UPDATE un produit
  app.put('/api/produits/:id', (req, res) => {
    const { id } = req.params;
    const { name, price, category, description } = req.body;
    db.query(
      'UPDATE produits SET name = ?, price = ?, category = ?, description = ? WHERE id = ?',
      [name, price, category, description, id],
      (err, result) => {
        if (err) return res.status(500).json({ error: err });
        res.json({ message: 'Produit mis à jour' });
      }
    );
  });

  // Supprimer un produit
  app.delete('/produits/:id', (req, res) => {
    const sql = 'DELETE FROM produits WHERE id = ?';
    const id = req.params.id;
  
    db.query(sql, [id], (err, result) => {
      if (err) {
        return res.status(500).json({ error: 'Erreur lors de la suppression du produit' });
      }
      res.json({ message: 'Produit supprimé avec succès' });
    });
  });
  

  // Créer la table si elle n'existe pas
db.query(`
  CREATE TABLE IF NOT EXISTS settings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(255),
    email VARCHAR(255),
    notifications BOOLEAN,
    darkMode BOOLEAN
)
`);

// Ajouter une configuration
app.post('/settings', (req, res) => {
  const { username, email, notifications, darkMode } = req.body;
  db.query('INSERT INTO settings (username, email, notifications, darkMode) VALUES (?, ?, ?, ?)', 
    [username, email, notifications, darkMode],
    (err, result) => {
      if (err) return res.status(500).json(err);
      res.json({ id: result.insertId, ...req.body });
    });
});

// Lire tous les paramètres
app.get('/settings', (req, res) => {
  db.query('SELECT * FROM settings', (err, data) => {
    if (err) return res.status(500).json(err);
    res.json(data);
  });
});

// Supprimer
app.delete('/settings/:id', (req, res) => {
  const { id } = req.params;
  db.query('DELETE FROM settings WHERE id = ?', [id], (err) => {
    if (err) return res.status(500).json(err);
    res.json({ message: 'Supprimé' });
  });
});

// Modifier
app.put('/settings/:id', (req, res) => {
  const { id } = req.params;
  const { username, email, notifications, darkMode } = req.body;
  db.query(
    'UPDATE settings SET username=?, email=?, notifications=?, darkMode=? WHERE id=?',
    [username, email, notifications, darkMode, id],
    (err) => {
      if (err) return res.status(500).json(err);
      res.json({ message: 'Mis à jour' });
    }
  );
});


// ▶ GET - Récupérer tous les utilisateurs
app.get('/api/users', (req, res) => {
  db.query('SELECT * FROM users', (err, results) => {
    if (err) return res.status(500).json({ error: err });
    res.json(results);
  });
});

// ▶ POST - Ajouter un utilisateur
app.post('/api/users', (req, res) => {
  const { name, email, phone, location, bio } = req.body;
  const sql = 'INSERT INTO users (name, email, phone, location, bio) VALUES (?, ?, ?, ?, ?)';
  db.query(sql, [name, email, phone, location, bio], (err, result) => {
    if (err) return res.status(500).json({ error: err });
    res.status(201).json({ id: result.insertId, name, email, phone, location, bio });
  });
});

// ▶ PUT - Modifier un utilisateur
app.put('/api/users/:id', (req, res) => {
  const { id } = req.params;
  const { name, email, phone, location, bio } = req.body;
  const sql = 'UPDATE users SET name = ?, email = ?, phone = ?, location = ?, bio = ? WHERE id = ?';
  db.query(sql, [name, email, phone, location, bio, id], (err) => {
    if (err) return res.status(500).json({ error: err });
    res.json({ message: 'Utilisateur mis à jour' });
  });
});

// ▶ DELETE - Supprimer un utilisateur
app.delete('/api/users/:id', (req, res) => {
  const { id } = req.params;
  db.query('DELETE FROM users WHERE id = ?', [id], (err) => {
    if (err) return res.status(500).json({ error: err });
    res.json({ message: 'Utilisateur supprimé' });
  });
});




// ==============================
// ROUTES
// ==============================

// ▶️ Liste des utilisateurs
app.get('/api/utilisateur', (req, res) => {
  db.query('SELECT * FROM utilisateur', (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result);
  });
});



// ▶️ Tâches récentes
app.get('/api/tache/:id', (req, res) => {
 
    const id = req.params.id;
    const sql = "SELECT * FROM tache WHERE id = ?";
    
    db.query(sql, [id], (err, result) => {
    
    if (err) return res.status(500).json(err);
    res.json(result);
  });
});

// ▶️ Ventes récentes
app.get('/api/vente/:id', (req, res) => {
 
  const id = req.params.id;
  const sql = "SELECT * FROM vente WHERE id = ?";
  
  db.query(sql, [id], (err, result) => {
  
  if (err) return res.status(500).json(err);
  res.json(result);
});
});

app.get('/api/vente', (req, res) => {
 
  const sql = "SELECT * FROM vente";
  
  db.query(sql, (err, result) => {
  
  if (err) return res.status(500).json(err);
  res.json(result);
});
});

// ▶️ Performance récentes
app.get('/api/performance/:id', (req, res) => {
 
  const id = req.params.id;
  const sql = "SELECT * FROM performance WHERE id = ?";
  
  db.query(sql, [id], (err, result) => {
  
  if (err) return res.status(500).json(err);
  res.json(result);
});
});


app.get('/api/performance', (req, res) => {
 
  const sql = "SELECT * FROM performance";
  
  db.query(sql, (err, result) => {
  
  if (err) return res.status(500).json(err);
  res.json(result);
});
});

// ▶️ Activités récentes
app.get('/api/activite', (req, res) => {
  db.query('SELECT * FROM activite ORDER BY date_activite DESC LIMIT 5', (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result);
  });
});


// Données utilisateurs 

app.get('/api/utilisateurs/:id', (req, res) => {
 
  const id = req.params.id;
  const sql = "SELECT * FROM utilisateurs WHERE id = ?";
  
  db.query(sql, [id], (err, result) => {
  
  if (err) return res.status(500).json(err);
  res.json(result);
});
});


app.get('/api/utilisateurs', (req, res) => {
 
  const sql = "SELECT * FROM utilisateurs";
  
  db.query(sql, (err, result) => {
  
  if (err) return res.status(500).json(err);
  res.json(result);
});
});

// Données revenu
app.get('/api/revenu/:id', (req, res) => {
  const id = req.params.id;
  const sql = "SELECT * FROM revenu WHERE id = ?";
  
  db.query(sql, [id], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(result);
  });
});

app.get('/api/revenu', (req, res) => {
 
  const sql = "SELECT * FROM revenu";
  
  db.query(sql, (err, result) => {
  
  if (err) return res.status(500).json(err);
  res.json(result);
});
});


// Données marche
app.get('/api/marche/:id', (req, res) => {
  const id = req.params.id;
  const sql = "SELECT * FROM marche WHERE id = ?";
  
  db.query(sql, [id], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(result);
  });
});

app.get('/api/marche', (req, res) => {
 
  const sql = "SELECT * FROM marche";
  
  db.query(sql, (err, result) => {
  
  if (err) return res.status(500).json(err);
  res.json(result);
});
});

// Données Croissance
app.get('/api/croissance/:id', (req, res) => {
  const id = req.params.id;
  const sql = "SELECT * FROM croissance WHERE id = ?";
  
  db.query(sql, [id], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(result);
  });
});

app.get('/api/croissance', (req, res) => {
 
  const sql = "SELECT * FROM croissance";
  
  db.query(sql, (err, result) => {
  
  if (err) return res.status(500).json(err);
  res.json(result);
});
});


// Démarrer le serveur
const PORT = 5000;
app.listen(PORT, () => console.log(`✅ Serveur lancé sur http://localhost:5000/api/produits`));
