const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const db = require('./database');
const customerRoutes = require('./routes/customers');
const measurementRoutes = require('./routes/measurements');
const orderRoutes = require('./routes/orders');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Initialize database and start server
db.init()
  .then(() => {
    // Routes
    app.use('/api/customers', customerRoutes);
    app.use('/api/measurements', measurementRoutes);
    app.use('/api/orders', orderRoutes);

    // Health check
    app.get('/api/health', (req, res) => {
      res.json({ status: 'OK', message: 'Server is running' });
    });

    app.get('/', (req, res) => {
      res.send('Backend is running!');
    });
    
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to initialize database:', err);
    process.exit(1);
  });

