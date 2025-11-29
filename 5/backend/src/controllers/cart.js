const { 
  getUserCart,
  addItemToCart,
  removeItemFromCart,
  updateCartItemQuantity,
  clearCart
} = require('../services/cart');
const { cartSchemas } = require('../middlewares/validation');

// Get user's cart
const getCartController = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Check if request accepts HTML (for htmx)
    const wantsHtml = req.headers.accept && req.headers.accept.includes('text/html');
    
    const cart = await getUserCart(userId);
    
    // If HTML is requested (htmx), return a partial HTML response for mini-cart
    if (wantsHtml) {
      const html = `
        <div id="mini-cart" hx-get="/cart" hx-trigger="every 30s" hx-target="#mini-cart" hx-swap="outerHTML" class="relative">
          <button class="flex items-center text-white">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <span class="ml-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs">
              ${cart.items.reduce((sum, item) => sum + item.quantity, 0)}
            </span>
          </button>

          <!-- Full cart view could be shown in a dropdown or separate page -->
          <div id="cart-dropdown" class="hidden absolute right-0 mt-2 w-64 bg-white rounded-md shadow-lg py-2 z-10">
            ${cart.items.length > 0
              ? cart.items.map(item => `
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
            ${cart.items.length > 0
              ? `<div class="px-4 py-2 border-t font-bold">
                  Total: $${cart.total_price.toFixed(2)}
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
      // JSON response
      res.json({ cart });
    }
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Add item to cart
const addItemToCartController = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Validate request body
    const { error, value } = cartSchemas.addItem.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const { productId, qty } = value;
    
    const cart = await addItemToCart(userId, productId, qty);
    
    // Check if request accepts HTML (for htmx)
    const wantsHtml = req.headers.accept && req.headers.accept.includes('text/html');
    
    if (wantsHtml) {
      // Return updated mini-cart HTML for htmx swap
      const html = `
        <div id="mini-cart" hx-get="/cart" hx-trigger="every 30s" hx-target="#mini-cart" hx-swap="outerHTML" class="relative">
          <button class="flex items-center text-white">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <span class="ml-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs">
              ${cart.items.reduce((sum, item) => sum + item.quantity, 0)}
            </span>
          </button>
        </div>
      `;
      res.send(html);
    } else {
      // JSON response
      res.json({ cart });
    }
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Remove item from cart
const removeItemFromCartController = async (req, res) => {
  try {
    const userId = req.user.id;
    const { productId } = req.params;
    
    const cart = await removeItemFromCart(userId, parseInt(productId));
    
    // Check if request accepts HTML (for htmx)
    const wantsHtml = req.headers.accept && req.headers.accept.includes('text/html');
    
    if (wantsHtml) {
      // Return updated mini-cart HTML for htmx swap
      const html = `
        <div id="mini-cart" hx-get="/cart" hx-trigger="every 30s" hx-target="#mini-cart" hx-swap="outerHTML" class="relative">
          <button class="flex items-center text-white">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <span class="ml-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs">
              ${cart.items.reduce((sum, item) => sum + item.quantity, 0)}
            </span>
          </button>
        </div>
      `;
      res.send(html);
    } else {
      // JSON response
      res.json({ cart });
    }
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Update item quantity in cart
const updateCartItemQuantityController = async (req, res) => {
  try {
    const userId = req.user.id;
    const { productId } = req.params;
    const { qty } = req.body;
    
    const cart = await updateCartItemQuantity(userId, parseInt(productId), qty);
    
    res.json({ cart });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Clear cart
const clearCartController = async (req, res) => {
  try {
    const userId = req.user.id;
    
    const cart = await clearCart(userId);
    
    res.json({ cart });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

module.exports = {
  getCartController,
  addItemToCartController,
  removeItemFromCartController,
  updateCartItemQuantityController,
  clearCartController
};