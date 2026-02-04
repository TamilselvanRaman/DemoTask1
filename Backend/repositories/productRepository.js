const db = require('../database/db');

/**
 * Product Repository
 * Handles all database operations for products
 * NO BUSINESS LOGIC - only data access
 */
class ProductRepository {
  /**
   * Get all products from database
   */
  async findAll() {
    try {
      const products = await db.all('SELECT * FROM Products');
      return products;
    } catch (error) {
      throw new Error(`Database error while fetching products: ${error.message}`);
    }
  }

  /**
   * Get product by ID
   */
  async findById(id) {
    try {
      const product = await db.get('SELECT * FROM Products WHERE id = ?', [id]);
      return product;
    } catch (error) {
      throw new Error(`Database error while fetching product: ${error.message}`);
    }
  }

  /**
   * Update product stock
   * Used within transaction - does not commit
   */
  async updateStock(productId, newStock) {
    try {
      const result = await db.run(
        'UPDATE Products SET stock = ? WHERE id = ?',
        [newStock, productId]
      );
      return result;
    } catch (error) {
      throw new Error(`Database error while updating stock: ${error.message}`);
    }
  }
}

module.exports = new ProductRepository();
