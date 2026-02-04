const db = require('../database/db');

/**
 * Order Repository
 * Handles all database operations for orders
 * NO BUSINESS LOGIC - only data access
 */
class OrderRepository {
  /**
   * Create a new order
   * Used within transaction - does not commit
   */
  async create(orderData) {
    try {
      const result = await db.run(
        'INSERT INTO Orders (productId, quantity, timestamp) VALUES (?, ?, ?)',
        [orderData.productId, orderData.quantity, orderData.timestamp]
      );
      return result;
    } catch (error) {
      throw new Error(`Database error while creating order: ${error.message}`);
    }
  }

  /**
   * Get all orders
   */
  async findAll() {
    try {
      const orders = await db.all('SELECT * FROM Orders');
      return orders;
    } catch (error) {
      throw new Error(`Database error while fetching orders: ${error.message}`);
    }
  }

  /**
   * Get order by ID
   */
  async findById(id) {
    try {
      const order = await db.get('SELECT * FROM Orders WHERE id = ?', [id]);
      return order;
    } catch (error) {
      throw new Error(`Database error while fetching order: ${error.message}`);
    }
  }
}

module.exports = new OrderRepository();
