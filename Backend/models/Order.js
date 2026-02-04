/**
 * Order Model
 * Represents an order in the grocery system
 */
class Order {
  constructor(id, productId, quantity, timestamp) {
    this.id = id;
    this.productId = productId;
    this.quantity = quantity;
    this.timestamp = timestamp || new Date().toISOString();
  }

  /**
   * Validate order request data
   */
  static validate(data) {
    const errors = [];
    
    if (!data.productId || typeof data.productId !== 'number') {
      errors.push('Product ID is required and must be a number');
    }
    
    if (!data.quantity || typeof data.quantity !== 'number') {
      errors.push('Quantity is required and must be a number');
    } else if (data.quantity <= 0) {
      errors.push('Quantity must be greater than 0');
    } else if (data.quantity < 0) {
      errors.push('Quantity must be positive');
    }
    
    return errors;
  }
}

module.exports = Order;
