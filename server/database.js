const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const DB_PATH = path.join(__dirname, 'tailor_shop.db');

let db = null;

const init = () => {
  return new Promise((resolve, reject) => {
    db = new sqlite3.Database(DB_PATH, (err) => {
      if (err) {
        console.error('Error opening database:', err);
        reject(err);
        return;
      }
      console.log('Connected to SQLite database');
      createTables()
        .then(() => {
          console.log('Database tables initialized');
          resolve();
        })
        .catch((err) => {
          console.error('Error creating tables:', err);
          reject(err);
        });
    });
  });
};

const runQuery = (query) => {
  return new Promise((resolve, reject) => {
    db.run(query, (err) => {
      if (err) {
        reject(err);
      } else {
        resolve();
      }
    });
  });
};

const createTables = async () => {
  try {
    // Enable foreign keys
    await runQuery('PRAGMA foreign_keys = ON');

    // Customers table
    await runQuery(`
      CREATE TABLE IF NOT EXISTS customers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        phone TEXT,
        email TEXT,
        address TEXT,
        notes TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Measurements table
    await runQuery(`
      CREATE TABLE IF NOT EXISTS measurements (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        customer_id INTEGER NOT NULL,
        garment_type TEXT NOT NULL,
        chest REAL,
        waist REAL,
        hips REAL,
        shoulder_width REAL,
        sleeve_length REAL,
        shirt_length REAL,
        pant_length REAL,
        inseam REAL,
        outseam REAL,
        neck_size REAL,
        bicep REAL,
        forearm REAL,
        thigh REAL,
        knee REAL,
        ankle REAL,
        custom_fields TEXT,
        notes TEXT,
        measurement_date DATETIME DEFAULT CURRENT_TIMESTAMP,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
      )
    `);

    // Orders table
    await runQuery(`
      CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        customer_id INTEGER NOT NULL,
        measurement_id INTEGER,
        garment_type TEXT NOT NULL,
        quantity INTEGER DEFAULT 1,
        order_date DATETIME DEFAULT CURRENT_TIMESTAMP,
        delivery_date DATETIME,
        status TEXT DEFAULT 'pending',
        price REAL,
        advance_payment REAL DEFAULT 0,
        notes TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
        FOREIGN KEY (measurement_id) REFERENCES measurements(id) ON DELETE SET NULL
      )
    `);

    // Create indexes for better performance
    await runQuery(`CREATE INDEX IF NOT EXISTS idx_customer_id ON measurements(customer_id)`);
    await runQuery(`CREATE INDEX IF NOT EXISTS idx_order_customer_id ON orders(customer_id)`);
    await runQuery(`CREATE INDEX IF NOT EXISTS idx_customer_name ON customers(name)`);
  } catch (err) {
    throw err;
  }
};

const getDb = () => {
  if (!db) {
    throw new Error('Database not initialized');
  }
  return db;
};

const close = () => {
  if (db) {
    db.close((err) => {
      if (err) {
        console.error('Error closing database:', err);
      } else {
        console.log('Database connection closed');
      }
    });
  }
};

module.exports = {
  init,
  getDb,
  close
};

