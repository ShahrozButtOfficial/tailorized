const express = require('express');
const router = express.Router();
const db = require('../database');

// Get all measurements
router.get('/', (req, res) => {
  const customerId = req.query.customer_id;
  const query = customerId
    ? `SELECT * FROM measurements WHERE customer_id = ? ORDER BY measurement_date DESC`
    : `SELECT m.*, c.name as customer_name FROM measurements m 
        LEFT JOIN customers c ON m.customer_id = c.id 
        ORDER BY m.measurement_date DESC`;
  
  db.getDb().all(query, customerId ? [customerId] : [], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

// Get measurement by ID
router.get('/:id', (req, res) => {
  const id = req.params.id;
  db.getDb().get(
    `SELECT m.*, c.name as customer_name, c.phone, c.email 
     FROM measurements m 
     LEFT JOIN customers c ON m.customer_id = c.id 
     WHERE m.id = ?`,
    [id],
    (err, row) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      if (!row) {
        res.status(404).json({ error: 'Measurement not found' });
        return;
      }
      res.json(row);
    }
  );
});

// Create new measurement
router.post('/', (req, res) => {
  const {
    customer_id,
    garment_type,
    chest,
    waist,
    hips,
    shoulder_width,
    sleeve_length,
    shirt_length,
    pant_length,
    inseam,
    outseam,
    neck_size,
    bicep,
    forearm,
    thigh,
    knee,
    ankle,
    custom_fields,
    notes,
    measurement_date
  } = req.body;
  
  if (!customer_id || !garment_type) {
    res.status(400).json({ error: 'Customer ID and garment type are required' });
    return;
  }
  
  const query = `INSERT INTO measurements (
    customer_id, garment_type, chest, waist, hips, shoulder_width,
    sleeve_length, shirt_length, pant_length, inseam, outseam,
    neck_size, bicep, forearm, thigh, knee, ankle, custom_fields, notes, measurement_date
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
  
  db.getDb().run(
    query,
    [
      customer_id,
      garment_type,
      chest || null,
      waist || null,
      hips || null,
      shoulder_width || null,
      sleeve_length || null,
      shirt_length || null,
      pant_length || null,
      inseam || null,
      outseam || null,
      neck_size || null,
      bicep || null,
      forearm || null,
      thigh || null,
      knee || null,
      ankle || null,
      custom_fields ? JSON.stringify(custom_fields) : null,
      notes || null,
      measurement_date || new Date().toISOString()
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

// Update measurement
router.put('/:id', (req, res) => {
  const id = req.params.id;
  const {
    garment_type,
    chest,
    waist,
    hips,
    shoulder_width,
    sleeve_length,
    shirt_length,
    pant_length,
    inseam,
    outseam,
    neck_size,
    bicep,
    forearm,
    thigh,
    knee,
    ankle,
    custom_fields,
    notes,
    measurement_date
  } = req.body;
  
  const query = `UPDATE measurements SET
    garment_type = ?, chest = ?, waist = ?, hips = ?, shoulder_width = ?,
    sleeve_length = ?, shirt_length = ?, pant_length = ?, inseam = ?, outseam = ?,
    neck_size = ?, bicep = ?, forearm = ?, thigh = ?, knee = ?, ankle = ?,
    custom_fields = ?, notes = ?, measurement_date = ?
    WHERE id = ?`;
  
  db.getDb().run(
    query,
    [
      garment_type,
      chest || null,
      waist || null,
      hips || null,
      shoulder_width || null,
      sleeve_length || null,
      shirt_length || null,
      pant_length || null,
      inseam || null,
      outseam || null,
      neck_size || null,
      bicep || null,
      forearm || null,
      thigh || null,
      knee || null,
      ankle || null,
      custom_fields ? JSON.stringify(custom_fields) : null,
      notes || null,
      measurement_date || new Date().toISOString(),
      id
    ],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      if (this.changes === 0) {
        res.status(404).json({ error: 'Measurement not found' });
        return;
      }
      res.json({ id, ...req.body });
    }
  );
});

// Delete measurement
router.delete('/:id', (req, res) => {
  const id = req.params.id;
  db.getDb().run('DELETE FROM measurements WHERE id = ?', [id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (this.changes === 0) {
      res.status(404).json({ error: 'Measurement not found' });
      return;
    }
    res.json({ message: 'Measurement deleted successfully' });
  });
});

module.exports = router;

