require('dotenv').config();
const express = require('express');
const cors = require('cors');
const db = require('./database/db');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Import routes
const productsRoutes = require('./routes/products');
const ordersRoutes = require('./routes/orders');

// Mount routes - ONLY these two APIs allowed
app.use('/products', productsRoutes);
app.use('/orders', ordersRoutes);

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Demo Task 1 - Mini Grocery Order System API',
    version: '1.0.0',
    endpoints: {
      products: 'GET /products',
      orders: 'POST /orders'
    }
  });
});

// 404 handler - catches any unauthorized endpoints
app.use((req, res) => {
  res.status(404).json({
    error: 'Endpoint not found',
    message: 'Only GET /products and POST /orders are allowed'
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({
    error: 'Internal server error',
    message: err.message
  });
});

// Initialize database and start server
async function startServer() {
  try {
    console.log('Initializing database...');
    await db.initialize(process.env.DB_PATH || './database/grocery.db');
    
    console.log('Creating schema...');
    await db.createSchema();
    
    console.log('Seeding data...');
    await db.seedData();
    
    app.listen(PORT, () => {
      console.log('='.repeat(50));
      console.log(`✓ Server running on http://localhost:${PORT}`);
      console.log(`✓ Database: ${process.env.DB_PATH || './database/grocery.db'}`);
      console.log('='.repeat(50));
      console.log('Available endpoints:');
      console.log(`  GET  http://localhost:${PORT}/products`);
      console.log(`  POST http://localhost:${PORT}/orders`);
      console.log('='.repeat(50));
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Handle graceful shutdown
process.on('SIGINT', async () => {
  console.log('\nShutting down gracefully...');
  await db.close();
  process.exit(0);
});

// Start the server
startServer();

module.exports = app;
