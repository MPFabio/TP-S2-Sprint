const express = require('express');
const { Pool } = require('pg');

const app = express();
const port = 3000;

// Configuration de la base de données
const pool = new Pool({
  host: process.env.DB_HOST || 'db',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'app',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'password',
});

// Middleware pour parser JSON
app.use(express.json());

// Route principale
app.get('/', (req, res) => {
  res.json({ ok: true, message: 'API is running' });
});

// Route de santé
app.get('/health', (req, res) => {
  res.send('OK');
});

// Route de test de la base de données
app.get('/db-health', async (req, res) => {
  try {
    const client = await pool.connect();
    const result = await client.query('SELECT NOW()');
    client.release();
    res.json({ 
      ok: true, 
      db: 'connected',
      timestamp: result.rows[0].now 
    });
  } catch (err) {
    res.status(500).json({ 
      ok: false, 
      db: 'disconnected',
      error: err.message 
    });
  }
});

// Démarrer le serveur
app.listen(port, '0.0.0.0', () => {
  console.log(`API server running on port ${port}`);
});

// Gestion gracieuse de l'arrêt
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  pool.end();
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  pool.end();
  process.exit(0);
});

