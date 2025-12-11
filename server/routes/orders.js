const express = require('express');
const router = express.Router();
const db = require('../database');

// Get all orders
router.get('/', (req, res) => {
  const status = req.query.status;
  const query = status
    ? `SELECT o.*, c.name as customer_name, c.phone 
       FROM orders o 
       LEFT JOIN customers c ON o.customer_id = c.id 
       WHERE o.status = ? 
       ORDER BY o.order_date DESC`
    : `SELECT o.*, c.name as customer_name, c.phone 
       FROM orders o 
       LEFT JOIN customers c ON o.customer_id = c.id 
       ORDER BY o.order_date DESC`;
  
  db.getDb().all(query, status ? [status] : [], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

// Get order by ID
router.get('/:id', (req, res) => {
  const id = req.params.id;
  db.getDb().get(
    `SELECT o.*, c.name as customer_name, c.phone, c.email, c.address 
     FROM orders o 
     LEFT JOIN customers c ON o.customer_id = c.id 
     WHERE o.id = ?`,
    [id],
    (err, row) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      if (!row) {
        res.status(404).json({ error: 'Order not found' });
        return;
      }
      res.json(row);
    }
  );
});

// Create new order
router.post('/', (req, res) => {
  const {
    customer_id,
    measurement_id,
    garment_type,
    quantity,
    order_date,
    delivery_date,
    status,
    price,
    advance_payment,
    notes
  } = req.body;
  
  if (!customer_id || !garment_type) {
    res.status(400).json({ error: 'Customer ID and garment type are required' });
    return;
  }
  
  db.getDb().run(
    `INSERT INTO orders (
      customer_id, measurement_id, garment_type, quantity, order_date,
      delivery_date, status, price, advance_payment, notes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      customer_id,
      measurement_id || null,
      garment_type,
      quantity || 1,
      order_date || new Date().toISOString(),
      delivery_date || null,
      status || 'pending',
      price || null,
      advance_payment || 0,
      notes || null
    ],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({ id: this.lastID, ...req.body });
    }
  );
});

// Update order
router.put('/:id', (req, res) => {
  const id = req.params.id;
  const {
    measurement_id,
    garment_type,
    quantity,
    order_date,
    delivery_date,
    status,
    price,
    advance_payment,
    notes
  } = req.body;
  
  db.getDb().run(
    `UPDATE orders SET
      measurement_id = ?, garment_type = ?, quantity = ?, order_date = ?,
      delivery_date = ?, status = ?, price = ?, advance_payment = ?, notes = ?,
      updated_at = CURRENT_TIMESTAMP
      WHERE id = ?`,
    [
      measurement_id || null,
      garment_type,
      quantity || 1,
      order_date || new Date().toISOString(),
      delivery_date || null,
      status || 'pending',
      price || null,
      advance_payment || 0,
      notes || null,
      id
    ],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      if (this.changes === 0) {
        res.status(404).json({ error: 'Order not found' });
        return;
      }
      res.json({ id, ...req.body });
    }
  );
});

// Delete order
router.delete('/:id', (req, res) => {
  const id = req.params.id;
  db.getDb().run('DELETE FROM orders WHERE id = ?', [id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (this.changes === 0) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }
    res.json({ message: 'Order deleted successfully' });
  });
});

// Get statistics
router.get('/stats/summary', (req, res) => {
  const queries = {
    total: 'SELECT COUNT(*) as count FROM orders',
    pending: "SELECT COUNT(*) as count FROM orders WHERE status = 'pending'",
    completed: "SELECT COUNT(*) as count FROM orders WHERE status = 'completed'",
    revenue: 'SELECT SUM(price) as total FROM orders WHERE status = "completed"',
    pendingRevenue: 'SELECT SUM(price) as total FROM orders WHERE status = "pending"'
  };
  
  const stats = {};
  let completed = 0;
  
  const getStat = (key, query) => {
    return new Promise((resolve, reject) => {
      db.getDb().get(query, [], (err, row) => {
        if (err) reject(err);
        else {
          stats[key] = row.count || row.total || 0;
          if (key === 'total') completed++;
          resolve();
        }
      });
    });
  };
  
  Promise.all([
    getStat('total', queries.total),
    getStat('pending', queries.pending),
    getStat('completed', queries.completed),
    getStat('revenue', queries.revenue),
    getStat('pendingRevenue', queries.pendingRevenue)
  ]).then(() => {
    res.json(stats);
  }).catch(err => {
    res.status(500).json({ error: err.message });
  });
});

module.exports = router;

