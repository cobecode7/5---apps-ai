const Cart = require('../models/Cart');
const CartItem = require('../models/CartItem');
const Product = require('../models/Product');
const { checkStock } = require('./products');

// Get user's cart
const getUserCart = async (userId) => {
  // Find existing cart or create a new one
  let cart = await Cart.query().where('user_id', userId).first();
  
  if (!cart) {
    cart = await Cart.query().insert({ user_id: userId });
  }
  
  // Get cart items with product information
  const cartItems = await CartItem.query()
    .where('cart_id', cart.id)
    .withGraphFetched('product');
  
  // Calculate total price
  const totalPrice = cartItems.reduce((sum, item) => {
    return sum + (item.product.price * item.quantity);
  }, 0);
  
  return {
    ...cart,
    items: cartItems,
    total_price: totalPrice
  };
};

// Add item to cart
const addItemToCart = async (userId, productId, quantity) => {
  // Validate product exists and has enough stock
  await checkStock(productId, quantity);
  
  // Find or create user's cart
  let cart = await Cart.query().where('user_id', userId).first();
  if (!cart) {
    cart = await Cart.query().insert({ user_id: userId });
  }
  
  // Check if item already in cart
  let cartItem = await CartItem.query()
    .where('cart_id', cart.id)
    .where('product_id', productId)
    .first();
  
  if (cartItem) {
    // Update quantity
    const newQuantity = cartItem.quantity + quantity;
    await checkStock(productId, newQuantity);
    
    cartItem = await CartItem.query()
      .patchAndFetchById(cartItem.id, { quantity: newQuantity });
  } else {
    // Create new cart item
    cartItem = await CartItem.query().insert({
      cart_id: cart.id,
      product_id: productId,
      quantity: quantity
    });
  }
  
  // Return updated cart
  return await getUserCart(userId);
};

// Remove item from cart
const removeItemFromCart = async (userId, productId) => {
  // Find user's cart
  const cart = await Cart.query().where('user_id', userId).first();
  if (!cart) {
    throw new Error('Cart not found');
  }
  
  // Remove item from cart
  const deleted = await CartItem.query()
    .where('cart_id', cart.id)
    .where('product_id', productId)
    .delete();
  
  if (deleted === 0) {
    throw new Error('Item not found in cart');
  }
  
  // Return updated cart
  return await getUserCart(userId);
};

// Update item quantity in cart
const updateCartItemQuantity = async (userId, productId, quantity) => {
  if (quantity <= 0) {
    return await removeItemFromCart(userId, productId);
  }
  
  // Validate product exists and has enough stock
  await checkStock(productId, quantity);
  
  // Find user's cart
  const cart = await Cart.query().where('user_id', userId).first();
  if (!cart) {
    throw new Error('Cart not found');
  }
  
  // Update item quantity
  const updatedItem = await CartItem.query()
    .where('cart_id', cart.id)
    .where('product_id', productId)
    .patchAndFetch({ quantity });
  
  if (!updatedItem) {
    throw new Error('Item not found in cart');
  }
  
  // Return updated cart
  return await getUserCart(userId);
};

// Clear cart
const clearCart = async (userId) => {
  // Find user's cart
  const cart = await Cart.query().where('user_id', userId).first();
  if (!cart) {
    throw new Error('Cart not found');
  }
  
  // Delete all items in cart
  await CartItem.query().where('cart_id', cart.id).delete();
  
  // Return empty cart
  return await getUserCart(userId);
};

module.exports = {
  getUserCart,
  addItemToCart,
  removeItemFromCart,
  updateCartItemQuantity,
  clearCart
};