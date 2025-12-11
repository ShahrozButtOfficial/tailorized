const express = require('express');
const router = express.Router();
const db = require('../database');

// Get all customers
router.get('/', (req, res) => {
  const search = req.query.search || '';
  const query = search
    ? `SELECT * FROM customers WHERE name LIKE ? OR phone LIKE ? OR email LIKE ? ORDER BY created_at DESC`
    : `SELECT * FROM customers ORDER BY created_at DESC`;
  
  const searchTerm = `%${search}%`;
  
  db.getDb().all(query, search ? [searchTerm, searchTerm, searchTerm] : [], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

// Get customer by ID
router.get('/:id', (req, res) => {
  const id = req.params.id;
  db.getDb().get('SELECT * FROM customers WHERE id = ?', [id], (err, row) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (!row) {
      res.status(404).json({ error: 'Customer not found' });
      return;
    }
    res.json(row);
  });
});

// Create new customer
router.post('/', (req, res) => {
  const { name, phone, email, address, notes } = req.body;
  
  if (!name) {
    res.status(400).json({ error: 'Name is required' });
    return;
  }
  
  db.getDb().run(
    `INSERT INTO customers (name, phone, email, address, notes) VALUES (?, ?, ?, ?, ?)`,
    [name, phone || null, email || null, address || null, notes || null],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({ id: this.lastID, ...req.body });
    }
  );
});

// Update customer
router.put('/:id', (req, res) => {
  const id = req.params.id;
  const { name, phone, email, address, notes } = req.body;
  
  if (!name) {
    res.status(400).json({ error: 'Name is required' });
    return;
  }
  
  db.getDb().run(
    `UPDATE customers SET name = ?, phone = ?, email = ?, address = ?, notes = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
    [name, phone || null, email || null, address || null, notes || null, id],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      if (this.changes === 0) {
        res.status(404).json({ error: 'Customer not found' });
        return;
      }
      res.json({ id, ...req.body });
    }
  );
});

// Delete customer
router.delete('/:id', (req, res) => {
  const id = req.params.id;
  db.getDb().run('DELETE FROM customers WHERE id = ?', [id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (this.changes === 0) {
      res.status(404).json({ error: 'Customer not found' });
      return;
    }
    res.json({ message: 'Customer deleted successfully' });
  });
});

// Get customer with measurements and orders
router.get('/:id/details', (req, res) => {
  const id = req.params.id;
  
  db.getDb().get('SELECT * FROM customers WHERE id = ?', [id], (err, customer) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (!customer) {
      res.status(404).json({ error: 'Customer not found' });
      return;
    }
    
    // Get measurements
    db.getDb().all('SELECT * FROM measurements WHERE customer_id = ? ORDER BY measurement_date DESC', [id], (err, measurements) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      
      // Get orders
      db.getDb().all('SELECT * FROM orders WHERE customer_id = ? ORDER BY order_date DESC', [id], (err, orders) => {
        if (err) {
          res.status(500).json({ error: err.message });
          return;
        }
        
        res.json({
          customer,
          measurements,
          orders
        });
      });
    });
  });
});

module.exports = router;

