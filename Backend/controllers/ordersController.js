const orderService = require('../services/orderService');

/**
 * Orders Controller
 * Handles HTTP requests for orders
 * NO BUSINESS LOGIC - delegates to service layer
 */
class OrdersController {
  /**
   * POST /orders
   * Place a new order
   */
  async placeOrder(req, res) {
    try {
      const orderRequest = req.body;

      // Delegate all logic to service
      const order = await orderService.placeOrder(orderRequest);

      res.status(201).json({
        success: true,
        message: 'Order placed successfully',
        order
      });
    } catch (error) {
      console.error('Error placing order:', error);
      
      const status = error.status || 500;
      const message = error.message || 'Failed to place order';

      res.status(status).json({
        success: false,
        error: message
      });
    }
  }
}

module.exports = new OrdersController();
