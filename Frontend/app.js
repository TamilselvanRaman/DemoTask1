// API Configuration
const API_BASE_URL = 'http://localhost:3001';

// State
let products = [];
let orderCount = 0;
let orderHistory = [];

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
  loadProducts();
  setupEventListeners();
  setupPageNavigation();
});

/**
 * Load products from API
 */
async function loadProducts() {
  const loadingEl = document.getElementById('loading');
  const tableEl = document.getElementById('products-table');
  const errorEl = document.getElementById('error');

  try {
    const response = await fetch(`${API_BASE_URL}/products`);
    
    if (!response.ok) {
      throw new Error('Failed to load products');
    }

    products = await response.json();
    
    // Hide loading
    loadingEl.classList.add('hidden');
    
    // Display products in table
    displayProductsTable(products);
    
    // Populate select dropdown
    populateProductSelect(products);
    
    // Update stats
    updateStats(products);

  } catch (error) {
    console.error('Error loading products:', error);
    loadingEl.classList.add('hidden');
    errorEl.textContent = `Error: ${error.message}`;
    errorEl.classList.remove('hidden');
  }
}

/**
 * Display products in enterprise data table
 */
function displayProductsTable(products) {
  const tableEl = document.getElementById('products-table');
  
  if (products.length === 0) {
    tableEl.innerHTML = '<p class="empty-state">No products available</p>';
    return;
  }

  const tableHTML = `
    <table class="data-table">
      <thead>
        <tr>
          <th>ID</th>
          <th>Product Name</th>
          <th>Price</th>
          <th>Stock</th>
          <th>Status</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        ${products.map(product => {
          const stockClass = product.stock < 20 ? 'stock-low' : 'stock-good';
          const stockStatus = product.stock < 20 ? 'Low Stock' : 'In Stock';
          
          return `
            <tr onclick="selectProduct(${product.id})">
              <td>${product.id}</td>
              <td class="product-name-cell">${escapeHtml(product.name)}</td>
              <td class="price-cell">$${product.price.toFixed(2)}</td>
              <td>${product.stock} units</td>
              <td><span class="stock-badge ${stockClass}">${stockStatus}</span></td>
              <td><button class="btn-secondary" style="padding: 6px 12px; font-size: 12px;">Select</button></td>
            </tr>
          `;
        }).join('')}
      </tbody>
    </table>
  `;

  tableEl.innerHTML = tableHTML;
  tableEl.classList.remove('hidden');
}

/**
 * Update dashboard statistics
 */
function updateStats(products) {
  // Total products
  document.getElementById('total-products').textContent = products.length;
  
  // Total orders
  document.getElementById('total-orders').textContent = orderCount;
  
  // Low stock items
  const lowStockCount = products.filter(p => p.stock < 20).length;
  document.getElementById('low-stock').textContent = lowStockCount;
  
  // Total revenue (mock calculation)
  const totalRevenue = products.reduce((sum, p) => sum + (p.price * 10), 0);
  document.getElementById('total-revenue').textContent = `$${totalRevenue.toFixed(2)}`;
}

/**
 * Populate product select dropdown
 */
function populateProductSelect(products) {
  const selectEl = document.getElementById('product-select');
  
  // Clear existing options except first
  selectEl.innerHTML = '<option value="">Select a product...</option>';
  
  products.forEach(product => {
    const option = document.createElement('option');
    option.value = product.id;
    option.textContent = `${product.name} - $${product.price.toFixed(2)} (${product.stock} available)`;
    selectEl.appendChild(option);
  });
}

/**
 * Select product from table row
 */
function selectProduct(productId) {
  const selectEl = document.getElementById('product-select');
  selectEl.value = productId;
  
  // Smooth scroll to form
  const formCard = document.querySelector('.order-form').closest('.content-card');
  formCard.scrollIntoView({ 
    behavior: 'smooth', 
    block: 'center' 
  });
  
  // Highlight the form card briefly
  formCard.style.boxShadow = '0 0 0 3px rgba(0, 102, 204, 0.2)';
  setTimeout(() => {
    formCard.style.boxShadow = '';
  }, 1000);
  
  // Focus on quantity input
  setTimeout(() => {
    document.getElementById('quantity').focus();
  }, 500);
}

/**
 * Setup page navigation
 */
function setupPageNavigation() {
  const sidebarItems = document.querySelectorAll('.sidebar-item[data-page]');
  
  sidebarItems.forEach(item => {
    item.addEventListener('click', function() {
      const pageName = this.getAttribute('data-page');
      
      // Update active sidebar item
      sidebarItems.forEach(i => i.classList.remove('active'));
      this.classList.add('active');
      
      // Show corresponding page
      const pages = document.querySelectorAll('.page-content');
      pages.forEach(page => page.classList.remove('active'));
      
      const targetPage = document.getElementById(`${pageName}-page`);
      if (targetPage) {
        targetPage.classList.add('active');
        
        // If switching to orders page, update the display
        if (pageName === 'orders') {
          displayOrderHistory();
        }
      }
    });
  });
}

/**
 * Setup event listeners
 */
function setupEventListeners() {
  const formEl = document.getElementById('order-form');
  formEl.addEventListener('submit', handleOrderSubmit);
}

/**
 * Handle order form submission
 */
async function handleOrderSubmit(e) {
  e.preventDefault();

  const submitBtn = e.target.querySelector('button[type="submit"]');
  const resultEl = document.getElementById('order-result');
  
  // Get form data
  const productId = parseInt(document.getElementById('product-select').value);
  const quantity = parseInt(document.getElementById('quantity').value);

  // Disable button
  submitBtn.disabled = true;
  submitBtn.textContent = 'Processing Order...';
  
  // Hide previous result
  resultEl.classList.add('hidden');

  try {
    const response = await fetch(`${API_BASE_URL}/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ productId, quantity })
    });

    const data = await response.json();

    if (response.ok) {
      // Success
      resultEl.className = 'order-result success';
      resultEl.innerHTML = `
        <h3>Order Placed Successfully</h3>
        <p><strong>Order ID:</strong> #${data.order.orderId}</p>
        <p><strong>Product:</strong> ${escapeHtml(data.order.productName)}</p>
        <p><strong>Quantity:</strong> ${data.order.quantity} units</p>
        <p><strong>Remaining Stock:</strong> ${data.order.remainingStock} units</p>
        <p style="margin-top: 12px; font-weight: 600;">Order has been successfully processed and recorded in the system.</p>
      `;
      
      // Add to order history
      const product = products.find(p => p.name === data.order.productName);
      orderHistory.push({
        orderId: data.order.orderId,
        productName: data.order.productName,
        quantity: data.order.quantity,
        price: product ? product.price : 0,
        totalPrice: product ? product.price * data.order.quantity : 0,
        timestamp: new Date().toISOString()
      });
      
      // Update cart count
      orderCount++;
      document.getElementById('cart-count').textContent = orderCount;
      
      // Reload products to show updated stock
      await loadProducts();
      
      // Reset form
      e.target.reset();

    } else {
      // Error from backend
      resultEl.className = 'order-result error';
      resultEl.innerHTML = `
        <h3>Order Processing Failed</h3>
        <p><strong>Error:</strong> ${escapeHtml(data.error || 'Unknown error occurred')}</p>
        <p style="margin-top: 10px;">Please verify the product availability and try again.</p>
      `;
    }

    resultEl.classList.remove('hidden');
    
    // Scroll to result
    resultEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

  } catch (error) {
    console.error('Error placing order:', error);
    resultEl.className = 'order-result error';
    resultEl.innerHTML = `
      <h3>Network Error</h3>
      <p><strong>Error:</strong> ${escapeHtml(error.message)}</p>
      <p>Unable to connect to the server. Please check your connection and try again.</p>
    `;
    resultEl.classList.remove('hidden');

  } finally {
    // Re-enable button
    submitBtn.disabled = false;
    submitBtn.textContent = 'Submit Order';
  }
}

/**
 * Display order history in Orders page
 */
function displayOrderHistory() {
  const tbody = document.getElementById('orders-history-tbody');
  
  if (orderHistory.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="5" style="text-align: center; padding: 40px; color: var(--gray-500);">
          No orders placed yet. Place your first order from the Products page.
        </td>
      </tr>
    `;
  } else {
    tbody.innerHTML = orderHistory.map(order => {
      const timestamp = new Date(order.timestamp).toLocaleString();
      
      return `
        <tr>
          <td><strong>#${order.orderId}</strong></td>
          <td class="product-name-cell">${escapeHtml(order.productName)}</td>
          <td>${order.quantity} units</td>
          <td class="price-cell">$${order.totalPrice.toFixed(2)}</td>
          <td>${timestamp}</td>
        </tr>
      `;
    }).reverse().join(''); // Reverse to show newest first
  }
  
  // Update orders page stats
  document.getElementById('orders-total-count').textContent = orderHistory.length;
  document.getElementById('orders-success-count').textContent = orderHistory.length;
  
  const totalRevenue = orderHistory.reduce((sum, order) => sum + order.totalPrice, 0);
  document.getElementById('orders-revenue').textContent = `$${totalRevenue.toFixed(2)}`;
  
  const avgOrder = orderHistory.length > 0 ? totalRevenue / orderHistory.length : 0;
  document.getElementById('orders-average').textContent = `$${avgOrder.toFixed(2)}`;
}

/**
 * Utility: Escape HTML to prevent XSS
 */
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
