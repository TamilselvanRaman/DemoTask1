const productRepository = require('../repositories/productRepository');

/**
 * Products Controller
 * Handles HTTP requests for products
 * NO BUSINESS LOGIC - only HTTP handling
 */

class ProductsController {
  /**
   * GET /products
   * Fetch all products
   */
  async getAllProducts(req, res) {
    try {
      const products = await productRepository.findAll();
      
      res.status(200).json(products);
    } catch (error) {
      console.error('Error fetching products:', error);
      res.status(500).json({
        error: 'Failed to fetch products',
        message: error.message
      });
    }
  }
}

module.exports = new ProductsController();
