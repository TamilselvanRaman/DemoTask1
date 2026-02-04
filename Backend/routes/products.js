const express = require('express');
const router = express.Router();
const productsController = require('../controllers/productsController');

/**
 * GET /products
 * Fetch all products
 */
router.get('/', productsController.getAllProducts.bind(productsController));

// No other routes allowed per requirements

module.exports = router;
