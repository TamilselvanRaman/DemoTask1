/**
 * Product Model
 * Represents a product in the grocery system
 */
class Product {
  constructor(id, name, price, stock) {
    this.id = id;
    this.name = name;
    this.price = price;
    this.stock = stock;
  }

  /**
   * Validate product data
   */
  static validate(data) {
    const errors = [];
    
    if (!data.name || typeof data.name !== 'string') {
      errors.push('Product name is required and must be a string');
    }
    
    if (data.price === undefined || typeof data.price !== 'number' || data.price <= 0) {
      errors.push('Product price must be a positive number');
    }
    
    if (data.stock === undefined || typeof data.stock !== 'number' || data.stock < 0) {
      errors.push('Product stock must be a non-negative number');
    }
    
    return errors;
  }
}

module.exports = Product;
