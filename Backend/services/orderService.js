const db = require('../database/db');
const productRepository = require('../repositories/productRepository');
const orderRepository = require('../repositories/orderRepository');
const Order = require('../models/Order');

/**
 * Order Service
 * Contains ALL business logic for order processing
 * Handles validation, stock checking, and transactional order creation
 */
class OrderService {
  /**
   * Place a new order
   * ALL LOGIC HAPPENS IN SINGLE TRANSACTION
   * 
   * @param {Object} orderRequest - { productId, quantity }
   * @returns {Object} Order details or error
   */
  async placeOrder(orderRequest) {
    // Validate request data
    const validationErrors = Order.validate(orderRequest);
    if (validationErrors.length > 0) {
      throw {
        status: 400,
        message: validationErrors.join(', ')
      };
    }

    const { productId, quantity } = orderRequest;

    try {
      // BEGIN TRANSACTION
      await db.beginTransaction();

      // 1. Check if product exists
      const product = await productRepository.findById(productId);
      
      if (!product) {
        await db.rollback();
        throw {
          status: 404,
          message: 'Product not found'
        };
      }

      // 2. Check if sufficient stock is available
      if (product.stock < quantity) {
        await db.rollback();
        throw {
          status: 400,
          message: `Insufficient stock. Available: ${product.stock}, Requested: ${quantity}`
        };
      }

      // 3. Calculate new stock
      const newStock = product.stock - quantity;

      // 4. Update product stock
      await productRepository.updateStock(productId, newStock);

      // 5. Create order record
      const orderData = {
        productId,
        quantity,
        timestamp: new Date().toISOString()
      };
      
      const result = await orderRepository.create(orderData);

      // COMMIT TRANSACTION
      await db.commit();

      // Return success response
      return {
        orderId: result.lastID,
        productId,
        productName: product.name,
        quantity,
        timestamp: orderData.timestamp,
        remainingStock: newStock
      };

    } catch (error) {
      // Rollback transaction on any error
      try {
        await db.rollback();
      } catch (rollbackError) {
        console.error('Rollback error:', rollbackError);
      }

      // Re-throw the error with appropriate status
      if (error.status) {
        throw error;
      } else {
        throw {
          status: 500,
          message: `Order processing failed: ${error.message}`
        };
      }
    }
  }
}

module.exports = new OrderService();
