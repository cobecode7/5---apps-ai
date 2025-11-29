const express = require('express');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const path = require('path');

require('dotenv').config();

// Initialize app
const app = express();

// Mock authentication middleware
const authenticateToken = (req, res, next) => {
  // This is a simplified version for development
  // In production, this would verify JWT
  req.user = { id: 2, name: 'John Doe', email: 'john@example.com' }; // Mock user
  next();
};

// Security middleware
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

// Rate limiting - using memory store for development
// For development, set higher limits
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 60000, // 1 minute
  max: parseInt(process.env.RATE_LIMIT_MAX) || 1000, // limit each IP to 1000 requests per windowMs for development
  message: 'Too many requests from this IP, please try again later.',
});
app.use(limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Cookie parser
app.use(cookieParser());

// Mock session for development
app.use((req, res, next) => {
  req.session = {};
  req.user = null; // Initialize user as null
  next();
});

// CORS configuration
app.use(
  cors({
    origin: process.env.NODE_ENV === 'production' ? false : true, // Allow all origins in development
    credentials: true,
  })
);

// Static files
app.use('/public', express.static(path.join(__dirname, 'backend/public')));
app.use('/assets', express.static(path.join(__dirname, 'frontend/assets')));

// Favicon
app.get('/favicon.ico', (req, res) => {
  res.sendFile(path.join(__dirname, 'backend/public/favicon.svg'));
});

// Routes for frontend pages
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

// Cart routes for development
app.get('/cart', authenticateToken, (req, res) => {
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
    const html = `
      <div id="mini-cart" class="relative">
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

    res.send(html);
  } else {
    res.json({ cart: cartData });
  }
});

app.post('/cart/add', authenticateToken, (req, res) => {
  const { productId, qty } = req.body;
  const userId = req.user.id;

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
    // Update quantity
    cartItem.quantity += parseInt(qty);
  } else {
    // Create new cart item
    const newItemId = cartItems.length > 0 ? Math.max(...cartItems.map(c => c.id)) + 1 : 1;
    cartItems.push({
      id: newItemId,
      cart_id: userCart.id,
      product_id: parseInt(productId),
      quantity: parseInt(qty)
    });
  }

  // Return updated cart
  res.redirect('/cart'); // Redirect to cart endpoint
});

app.delete('/cart/items/:productId', authenticateToken, (req, res) => {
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

  // Return updated cart
  res.redirect('/cart'); // Redirect to cart endpoint
});

// Mock admin check middleware
const requireAdmin = (req, res, next) => {
  // Simplified for development
  next();
};

// Mock models with in-memory storage
let users = [
  { id: 1, name: 'Admin User', email: 'admin@example.com', is_admin: true },
  { id: 2, name: 'John Doe', email: 'john@example.com', is_admin: false }
];

let products = [
  { id: 1, name: 'Brake Pads', description: 'Quality brake pads for your vehicle', sku: 'BP001', price: 49.99, stock: 50, category_id: 1, manufacturer: 'ACME' },
  { id: 2, name: 'Oil Filter', description: 'High efficiency oil filter', sku: 'OF002', price: 12.99, stock: 100, category_id: 2, manufacturer: 'FilterCorp' },
  { id: 3, name: 'Air Filter', description: 'Performance air filter', sku: 'AF003', price: 24.99, stock: 75, category_id: 2, manufacturer: 'FilterCorp' },
  { id: 4, name: 'Spark Plugs', description: 'Iridium spark plugs for better performance', sku: 'SP004', price: 34.50, stock: 200, category_id: 1, manufacturer: 'SparkCo' },
  { id: 5, name: 'Windshield Wipers', description: 'All-season windshield wipers', sku: 'WW005', price: 22.99, stock: 150, category_id: 3, manufacturer: 'WiperPro' }
];

// In-memory cart storage for development
let carts = [
  { id: 1, user_id: 2 } // John Doe's cart
];

let cartItems = [
  { id: 1, cart_id: 1, product_id: 1, quantity: 2 },
  { id: 2, cart_id: 1, product_id: 2, quantity: 1 }
];

// Routes for development/testing
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'frontend/index.html'));
});

// Auth routes (mock)
app.post('/auth/register', (req, res) => {
  res.json({ message: 'Registration would happen here in a full implementation' });
});

app.post('/auth/login', (req, res) => {
  // In a real app, this would authenticate and return tokens
  res.json({ 
    message: 'Login successful in full implementation',
    user: { id: 1, name: 'Test User', email: 'test@example.com', is_admin: false }
  });
});

app.get('/auth/profile', authenticateToken, (req, res) => {
  res.json({ user: { id: 1, name: 'Test User', email: 'test@example.com' } });
});

// Product routes (mock)
app.get('/products', (req, res) => {
  const { category, make, model, q, price_min, price_max } = req.query;
  
  let filteredProducts = [...products];
  
  if (category) {
    filteredProducts = filteredProducts.filter(p => p.category_id == category);
  }
  
  if (q) {
    filteredProducts = filteredProducts.filter(p => 
      p.name.toLowerCase().includes(q.toLowerCase()) || 
      p.description.toLowerCase().includes(q.toLowerCase())
    );
  }
  
  if (price_min) {
    filteredProducts = filteredProducts.filter(p => p.price >= parseFloat(price_min));
  }
  
  if (price_max) {
    filteredProducts = filteredProducts.filter(p => p.price <= parseFloat(price_max));
  }
  
  // Check if request accepts HTML (for htmx)
  const wantsHtml = req.headers.accept && req.headers.accept.includes('text/html');
  
  if (wantsHtml) {
    let html = '<div class="products-grid grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">';
    
    filteredProducts.forEach(product => {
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
                hx-swap="innerHTML"
                class="w-full bg-blue-500 hover:bg-blue-700 text-white py-2 px-4 rounded">
                Add to Cart
              </button>
            </div>
          </div>
        </div>
      `;
    });
    
    html += '</div>';
    res.send(html);
  } else {
    res.json({ products: filteredProducts, total: filteredProducts.length });
  }
});

app.get('/products/:id', (req, res) => {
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
                hx-swap="innerHTML"
                class="w-full bg-blue-500 hover:bg-blue-700 text-white py-3 px-4 rounded font-semibold">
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
});

// Cart routes (mock)
app.get('/cart', authenticateToken, (req, res) => {
  // Check if request accepts HTML (for htmx)
  const wantsHtml = req.headers.accept && req.headers.accept.includes('text/html');
  
  if (wantsHtml) {
    // Simple mock cart display for htmx
    const html = `
      <div id="mini-cart" class="relative">
        <button class="flex items-center text-white">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
          <span class="ml-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs">
            3
          </span>
        </button>
      </div>
    `;
    res.send(html);
  } else {
    res.json({ 
      cart: { 
        id: 1, 
        user_id: 1, 
        items: [
          { id: 1, product_id: 1, quantity: 2, product: products[0] },
          { id: 2, product_id: 2, quantity: 1, product: products[1] }
        ],
        total_price: 112.97
      } 
    });
  }
});

app.post('/cart/add', authenticateToken, (req, res) => {
  const { productId, qty } = req.body;
  
  // Mock adding to cart
  const product = products.find(p => p.id == productId);
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }
  
  // Check if we have enough stock
  if (product.stock < qty) {
    return res.status(400).json({ error: 'Not enough stock' });
  }
  
  // Mock: add to cart
  res.json({ 
    message: 'Item added to cart', 
    cart: { 
      id: 1, 
      user_id: 1, 
      items: [
        { id: 1, product_id: 1, quantity: 2, product: products[0] },
        { id: 2, product_id: 2, quantity: 1, product: products[1] },
        { id: 3, product_id: parseInt(productId), quantity: parseInt(qty), product: product }
      ],
      total_price: 112.97 + (product.price * qty)
    } 
  });
});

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
  console.log('Database connection skipped for development');
  console.log('For full functionality, please set up your database and Redis server');
});

module.exports = { app };