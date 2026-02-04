const express = require('express');
const router = express.Router();
const ordersController = require('../controllers/ordersController');

/**
 * POST /orders
 * Place a new order
 */
router.post('/', ordersController.placeOrder.bind(ordersController));

// No other routes allowed per requirements

module.exports = router;
