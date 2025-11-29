const express = require('express');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const path = require('path');

require('dotenv').config();

// Initialize app
const app = express();

// Mock authentication middleware (placed before routes)
const authenticateToken = (req, res, next) => {
  // This is a simplified version for development
  // In production, this would verify JWT
  req.user = { id: 2, name: 'John Doe', email: 'john@example.com' }; // Mock user
  next();
};

// Security middleware (with less restrictive settings for development)
// Removed rate limiting completely
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com", "https://cdn.jsdelivr.net", "https://unpkg.com", "https://cdnjs.cloudflare.com"],
      scriptSrc: ["'self'", "https://unpkg.com", "https://cdn.tailwindcss.com", "https://cdn.jsdelivr.net", "'unsafe-inline'", "'unsafe-eval'"],
      imgSrc: ["'self'", "data:", "https:",],
      fontSrc: ["'self'", "https://fonts.gstatic.com", "https://cdn.jsdelivr.net", "https://cdnjs.cloudflare.com"],
      connectSrc: ["'self'", "http://localhost:8080"],
      frameSrc: ["'self'"],
      objectSrc: ["'none'"],
    },
  },
  crossOriginEmbedderPolicy: false,
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Cookie parser
app.use(cookieParser());

// Static files
app.use('/public', express.static(path.join(__dirname, 'backend/public')));
app.use('/assets', express.static(path.join(__dirname, 'frontend/assets')));

// Favicon
app.get('/favicon.ico', (req, res) => {
  res.sendFile(path.join(__dirname, 'backend/public/favicon.svg'));
});

// Routes for frontend pages (HTML pages)
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'frontend/index.html'));
});

app.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname, 'frontend/pages/login.html'));
});

app.get('/register', (req, res) => {
  res.sendFile(path.join(__dirname, 'frontend/pages/register.html'));
});

app.get('/account', (req, res) => {
  res.sendFile(path.join(__dirname, 'frontend/pages/account.html'));
});

app.get('/cart', (req, res) => {
  res.sendFile(path.join(__dirname, 'frontend/pages/cart.html'));
});

app.get('/checkout', (req, res) => {
  res.sendFile(path.join(__dirname, 'frontend/pages/checkout.html'));
});

app.get('/orders', (req, res) => {
  res.sendFile(path.join(__dirname, 'frontend/pages/orders.html'));
});

app.get('/categories', (req, res) => {
  res.sendFile(path.join(__dirname, 'frontend/pages/categories.html'));
});

app.get('/deals', (req, res) => {
  res.sendFile(path.join(__dirname, 'frontend/pages/deals.html'));
});

app.get('/products', (req, res) => {
  res.sendFile(path.join(__dirname, 'frontend/pages/products.html'));
});

app.get('/product/:id', (req, res) => {
  res.sendFile(path.join(__dirname, 'frontend/pages/product.html'));
});

app.get('/settings', (req, res) => {
  res.sendFile(path.join(__dirname, 'frontend/pages/settings.html'));
});

// In-memory data storage for development
let users = [
  { id: 1, name: 'Admin User', email: 'admin@example.com', is_admin: true },
  { id: 2, name: 'John Doe', email: 'john@example.com', is_admin: false }
];

let products = [
  { id: 1, name: 'Brake Pads', description: 'Quality brake pads for your vehicle', sku: 'BP001', price: 49.99, stock: 50, category_id: 1, manufacturer: 'ACME' },
  { id: 2, name: 'Oil Filter', description: 'High efficiency oil filter', sku: 'OF002', price: 12.99, stock: 100, category_id: 2, manufacturer: 'FilterCorp' },
  { id: 3, name: 'Air Filter', description: 'Performance air filter', sku: 'AF003', price: 24.99, stock: 75, category_id: 2, manufacturer: 'FilterCorp' },
  { id: 4, name: 'Spark Plugs', description: 'Iridium spark plugs for better performance', sku: 'SP004', price: 34.50, stock: 200, category_id: 1, manufacturer: 'SparkCo' },
  { id: 5, name: 'Windshield Wipers', description: 'All-season windshield wipers', sku: 'WW005', price: 22.99, stock: 150, category_id: 3, manufacturer: 'WiperPro' },
  { id: 6, name: 'Battery', description: 'High capacity automotive battery', sku: 'BT006', price: 129.99, stock: 30, category_id: 5, manufacturer: 'PowerMax' },
  { id: 7, name: 'Headlight Bulb', description: 'LED headlight replacement bulb', sku: 'HB007', price: 45.99, stock: 80, category_id: 7, manufacturer: 'BrightLite' },
  { id: 8, name: 'Fuel Filter', description: 'High-flow fuel filter', sku: 'FF008', price: 28.75, stock: 90, category_id: 2, manufacturer: 'FilterCorp' }
];

// In-memory cart storage for development
let carts = [
  { id: 1, user_id: 2 } // John Doe's cart
];

let cartItems = [
  { id: 1, cart_id: 1, product_id: 1, quantity: 2 },
  { id: 2, cart_id: 1, product_id: 2, quantity: 1 }
];

// API routes for htmx interactions

// Cart API routes
app.get('/cart', authenticateToken, (req, res) => {
  try {
    // Get user's cart
    const userId = req.user.id;
    let userCart = carts.find(c => c.user_id === userId);
    
    if (!userCart) {
      // Create new cart if doesn't exist
      const newCartId = carts.length > 0 ? Math.max(...carts.map(c => c.id)) + 1 : 1;
      userCart = { id: newCartId, user_id: userId };
      carts.push(userCart);
    }
    
    // Get cart items
    const items = cartItems.filter(item => item.cart_id === userCart.id);
    
    // Get product details for each item
    const itemsWithProducts = items.map(item => {
      const product = products.find(p => p.id === item.product_id);
      return {
        ...item,
        product: product
      };
    });
    
    // Calculate total
    const total = itemsWithProducts.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
    
    const cartData = {
      ...userCart,
      items: itemsWithProducts,
      total_price: total
    };
    
    // Check if HTML is requested (for htmx)
    const wantsHtml = req.headers.accept && req.headers.accept.includes('text/html');
    
    if (wantsHtml) {
      const totalItems = cartData.items.reduce((sum, item) => sum + item.quantity, 0);
      const cartHtml = `
        <div id="mini-cart" class="relative" hx-get="/cart" hx-trigger="load" hx-target="#mini-cart" hx-swap="outerHTML">
          <button class="flex items-center text-white">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <span class="ml-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs">
              ${totalItems}
            </span>
          </button>
          
          <!-- Full cart view could be shown in a dropdown or separate page -->
          <div id="cart-dropdown" class="hidden absolute right-0 mt-2 w-64 bg-white rounded-md shadow-lg py-2 z-10">
            ${cartData.items.length > 0 
              ? cartData.items.map(item => `
                <div class="px-4 py-2 border-b">
                  <div class="flex justify-between">
                    <span class="font-medium">${item.product.name}</span>
                    <span>$${(item.product.price * item.quantity).toFixed(2)}</span>
                  </div>
                  <div class="flex justify-between text-sm text-gray-500">
                    <span>Qty: ${item.quantity}</span>
                    <button 
                      hx-delete="/cart/items/${item.product_id}"
                      hx-target="#mini-cart"
                      hx-swap="outerHTML"
                      class="text-red-500 hover:text-red-700">
                      Remove
                    </button>
                  </div>
                </div>
              `).join('') 
              : '<div class="px-4 py-2 text-center text-gray-500">Your cart is empty</div>'
            }
            ${cartData.items.length > 0 
              ? `<div class="px-4 py-2 border-t font-bold">
                  Total: $${cartData.total_price.toFixed(2)}
                  <br>
                  <a href="/cart" class="text-blue-500 hover:underline text-sm">View Full Cart</a>
                </div>` 
              : ''
            }
          </div>
        </div>
      `;
      
      res.send(cartHtml);
    } else {
      res.json({ cart: cartData });
    }
  } catch (error) {
    console.error('Error in /cart route:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/cart/add', authenticateToken, (req, res) => {
  try {
    const { productId, qty = 1 } = req.body || {};
    const userId = req.user.id;
    
    if (!productId || !qty) {
      return res.status(400).json({ error: 'Product ID and quantity are required' });
    }
    
    // Find or create user's cart
    let userCart = carts.find(c => c.user_id === userId);
    if (!userCart) {
      const newCartId = carts.length > 0 ? Math.max(...carts.map(c => c.id)) + 1 : 1;
      userCart = { id: newCartId, user_id: userId };
      carts.push(userCart);
    }
    
    // Check if product exists
    const product = products.find(p => p.id == productId);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    // Check if item already in cart
    let cartItem = cartItems.find(item => 
      item.cart_id === userCart.id && 
      item.product_id == productId
    );
    
    if (cartItem) {
      // Update quantity (make sure not to exceed stock)
      const newQuantity = cartItem.quantity + parseInt(qty);
      if (newQuantity > product.stock) {
        return res.status(400).json({ error: `Only ${product.stock} items in stock` });
      }
      cartItem.quantity = newQuantity;
    } else {
      // Make sure we're not exceeding stock
      if (parseInt(qty) > product.stock) {
        return res.status(400).json({ error: `Only ${product.stock} items in stock` });
      }
      // Create new cart item
      const newItemId = cartItems.length > 0 ? Math.max(...cartItems.map(c => c.id)) + 1 : 1;
      cartItems.push({
        id: newItemId,
        cart_id: userCart.id,
        product_id: parseInt(productId),
        quantity: parseInt(qty)
      });
    }
    
    // Return updated cart for htmx swap
    res.redirect('/cart');
  } catch (error) {
    console.error('Error in /cart/add route:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.delete('/cart/items/:productId', authenticateToken, (req, res) => {
  try {
    const { productId } = req.params;
    const userId = req.user.id;
    
    // Find user's cart
    const userCart = carts.find(c => c.user_id === userId);
    if (!userCart) {
      return res.status(404).json({ error: 'Cart not found' });
    }
    
    // Find and remove item
    const itemIndex = cartItems.findIndex(item => 
      item.cart_id === userCart.id && 
      item.product_id == productId
    );
    
    if (itemIndex !== -1) {
      cartItems.splice(itemIndex, 1);
    } else {
      return res.status(404).json({ error: 'Item not found in cart' });
    }
    
    // Return updated cart for htmx swap
    res.redirect('/cart');
  } catch (error) {
    console.error('Error in /cart/items/:productId route:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Product API routes
app.get('/products', (req, res) => {
  try {
    const { category, make, model, q, price_min, price_max, limit = 20, offset = 0 } = req.query;
    
    let filteredProducts = [...products];
    
    if (category) {
      filteredProducts = filteredProducts.filter(p => p.category_id == category);
    }
    
    if (q) {
      filteredProducts = filteredProducts.filter(p => 
        p.name.toLowerCase().includes(q.toLowerCase()) || 
        p.description.toLowerCase().includes(q.toLowerCase()) ||
        p.sku.toLowerCase().includes(q.toLowerCase())
      );
    }
    
    if (price_min) {
      filteredProducts = filteredProducts.filter(p => p.price >= parseFloat(price_min));
    }
    
    if (price_max) {
      filteredProducts = filteredProducts.filter(p => p.price <= parseFloat(price_max));
    }
    
    // Apply pagination
    const start = parseInt(offset);
    const end = start + parseInt(limit);
    const paginatedProducts = filteredProducts.slice(start, end);
    
    // Check if request accepts HTML (for htmx)
    const wantsHtml = req.headers.accept && req.headers.accept.includes('text/html');
    
    if (wantsHtml) {
      let html = '<div class="products-grid grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">';
      
      paginatedProducts.forEach(product => {
        html += `
          <div class="product-card bg-white rounded-lg shadow-md overflow-hidden">
            <div class="p-4">
              <h3 class="font-bold text-lg mb-2">${product.name}</h3>
              <p class="text-gray-600 text-sm mb-2">SKU: ${product.sku}</p>
              <p class="text-gray-700 mb-3">${product.description}</p>
              <div class="flex justify-between items-center">
                <span class="font-bold text-lg">$${product.price}</span>
                <span class="bg-gray-200 px-2 py-1 rounded text-sm">
                  ${product.stock} in stock
                </span>
              </div>
              <div class="mt-4">
                <button 
                  hx-post="/cart/add" 
                  hx-vals='{"productId": "${product.id}", "qty": 1}' 
                  hx-target="#mini-cart" 
                  hx-swap="outerHTML"
                  class="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg transition duration-300">
                  Add to Cart
                </button>
              </div>
            </div>
          </div>
        `;
      });
      
      html += '</div>';
      
      // Add pagination controls
      const totalPages = Math.ceil(filteredProducts.length / limit);
      const currentPage = Math.floor(start / limit) + 1;
      
      if (totalPages > 1) {
        html += `
          <div class="pagination mt-6 flex justify-center">
            <nav class="flex space-x-2">
        `;
        
        // Previous button
        if (currentPage > 1) {
          const prevOffset = (currentPage - 2) * limit;
          html += `
            <a 
              href="?limit=${limit}&offset=${prevOffset}"
              class="px-3 py-1 border rounded bg-blue-500 text-white"
              hx-get="/products?limit=${limit}&offset=${prevOffset}"
              hx-target="#product-list"
              hx-swap="innerHTML">
              &laquo; Prev
            </a>
          `;
        }
        
        // Page numbers
        for (let i = Math.max(1, currentPage - 2); i <= Math.min(totalPages, currentPage + 2); i++) {
          const pageOffset = (i - 1) * limit;
          const activeClass = (i === currentPage) ? 'bg-blue-500 text-white' : 'hover:bg-gray-200';
          html += `
            <a 
              href="?limit=${limit}&offset=${pageOffset}"
              class="px-3 py-1 border rounded ${activeClass}"
              hx-get="/products?limit=${limit}&offset=${pageOffset}"
              hx-target="#product-list"
              hx-swap="innerHTML">
              ${i}
            </a>
          `;
        }
        
        // Next button
        if (currentPage < totalPages) {
          const nextOffset = (currentPage) * limit;
          html += `
            <a 
              href="?limit=${limit}&offset=${nextOffset}"
              class="px-3 py-1 border rounded bg-blue-500 text-white"
              hx-get="/products?limit=${limit}&offset=${nextOffset}"
              hx-target="#product-list"
              hx-swap="innerHTML">
              Next &raquo;
            </a>
          `;
        }
        
        html += '</nav></div>';
      }
      
      res.send(html);
    } else {
      res.json({ 
        products: paginatedProducts, 
        total: filteredProducts.length,
        limit: parseInt(limit),
        offset: parseInt(offset)
      });
    }
  } catch (error) {
    console.error('Error in /products route:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/products/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const product = products.find(p => p.id === id);
    
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    // Check if request accepts HTML (for htmx)
    const wantsHtml = req.headers.accept && req.headers.accept.includes('text/html');
    
    if (wantsHtml) {
      const html = `
        <div class="product-detail bg-white rounded-lg shadow-md p-6">
          <h1 class="text-2xl font-bold mb-4">${product.name}</h1>
          
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <p class="text-gray-700 mb-2"><span class="font-semibold">SKU:</span> ${product.sku}</p>
              <p class="text-gray-700 mb-2"><span class="font-semibold">Price:</span> $${product.price}</p>
              <p class="text-gray-700 mb-2"><span class="font-semibold">Stock:</span> ${product.stock}</p>
              <p class="text-gray-700 mb-2"><span class="font-semibold">Manufacturer:</span> ${product.manufacturer}</p>
              
              <div class="mb-4">
                <h3 class="font-semibold text-lg mb-2">Description</h3>
                <p class="text-gray-700">${product.description}</p>
              </div>
            </div>
            
            <div class="flex flex-col items-center">
              <div class="bg-gray-200 border-2 border-dashed rounded-xl w-64 h-64 flex items-center justify-center mb-6">
                Product Image
              </div>
              
              <div class="w-full">
                <div class="flex items-center mb-4">
                  <label for="quantity" class="mr-2">Quantity:</label>
                  <input 
                    type="number" 
                    id="quantity" 
                    name="quantity" 
                    value="1" 
                    min="1" 
                    max="${product.stock}"
                    class="border rounded p-2 w-20"
                  >
                </div>
                
                <button 
                  hx-post="/cart/add" 
                  hx-vals='{"productId": "${product.id}", "qty": 1}' 
                  hx-target="#mini-cart" 
                  hx-swap="outerHTML"
                  class="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 px-4 rounded font-semibold transition duration-300">
                  Add to Cart
                </button>
              </div>
            </div>
          </div>
        </div>
      `;
      
      res.send(html);
    } else {
      res.json({ product });
    }
  } catch (error) {
    console.error('Error in /products/:id route:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Orders API route
app.get('/orders', authenticateToken, (req, res) => {
  // Mock orders for the user
  const mockOrders = [
    { id: 1, total_price: 124.97, status: 'completed', created_at: new Date().toISOString() },
    { id: 2, total_price: 89.98, status: 'shipped', created_at: new Date(Date.now() - 86400000).toISOString() },
    { id: 3, total_price: 45.99, status: 'processing', created_at: new Date(Date.now() - 172800000).toISOString() }
  ];

  // Check if HTML is requested (for htmx)
  const wantsHtml = req.headers.accept && req.headers.accept.includes('text/html');

  if (wantsHtml) {
    let html = `
      <div class="orders-container">
        <h3 class="text-xl font-semibold mb-4">Recent Orders</h3>
    `;

    if (mockOrders.length > 0) {
      html += '<div class="space-y-4">';
      mockOrders.forEach(order => {
        html += `
          <div class="bg-white p-4 rounded-lg shadow">
            <div class="flex justify-between items-center">
              <div>
                <p class="font-semibold">Order #${order.id}</p>
                <p class="text-gray-600">Date: ${new Date(order.created_at).toLocaleDateString()}</p>
              </div>
              <div class="text-right">
                <p class="font-bold">$${order.total_price.toFixed(2)}</p>
                <p class="text-sm capitalize ${order.status === 'completed' ? 'text-green-600' : order.status === 'shipped' ? 'text-blue-600' : 'text-yellow-600'}">
                  ${order.status}
                </p>
              </div>
            </div>
          </div>
        `;
      });
      html += '</div>';
    } else {
      html += '<p class="text-gray-600">No orders found</p>';
    }

    html += '</div>';
    res.send(html);
  } else {
    res.json({ orders: mockOrders });
  }
});

// Profile API route
app.get('/auth/profile', authenticateToken, (req, res) => {
  // Find user based on mocked token
  const user = users.find(u => u.id === req.user.id);
  
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  
  // Check if HTML is requested (for htmx)
  const wantsHtml = req.headers.accept && req.headers.accept.includes('text/html');
  
  if (wantsHtml) {
    const html = `
      <div id="profile-data" class="bg-white p-6 rounded-lg shadow">
        <h3 class="text-xl font-semibold mb-4">Profile Information</h3>
        <div class="space-y-2">
          <p><span class="font-semibold">Name:</span> ${user.name}</p>
          <p><span class="font-semibold">Email:</span> ${user.email}</p>
          <p><span class="font-semibold">Member Since:</span> ${new Date().toLocaleDateString()}</p>
        </div>
      </div>
    `;
    res.send(html);
  } else {
    res.json({ user });
  }
});

// CORS configuration
app.use(
  cors({
    origin: process.env.NODE_ENV === 'production' ? false : true, // Allow all origins in development
    credentials: true,
  })
);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`Development server running on port ${PORT}`);
  console.log('For full functionality, please set up your database and Redis server');
});

module.exports = { app };