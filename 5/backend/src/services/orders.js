const Order = require('../models/Order');
const OrderItem = require('../models/OrderItem');
const Cart = require('../models/Cart');
const CartItem = require('../models/CartItem');
const { reduceStock } = require('./products');

// Create a new order from user's cart
const createOrder = async (userId, shippingAddress, paymentMethod) => {
  // Get user's cart
  const cart = await Cart.query().where('user_id', userId).first();
  if (!cart) {
    throw new Error('Cart not found');
  }
  
  // Get cart items
  const cartItems = await CartItem.query()
    .where('cart_id', cart.id)
    .withGraphFetched('product');
  
  if (cartItems.length === 0) {
    throw new Error('Cart is empty');
  }
  
  // Calculate total price
  const totalPrice = cartItems.reduce((sum, item) => {
    return sum + (item.product.price * item.quantity);
  }, 0);
  
  // Start a database transaction
  const trx = await Order.startTransaction();
  
  try {
    // Create order
    const order = await Order.query(trx).insert({
      user_id: userId,
      total_price: totalPrice,
      status: 'pending'
    });
    
    // Create order items and reduce stock
    for (const cartItem of cartItems) {
      // Create order item
      await OrderItem.query(trx).insert({
        order_id: order.id,
        product_id: cartItem.product_id,
        quantity: cartItem.quantity,
        price_at_purchase: cartItem.product.price
      });
      
      // Reduce stock
      await reduceStock(cartItem.product_id, cartItem.quantity);
    }
    
    // Clear the cart after order is created
    await CartItem.query(trx).where('cart_id', cart.id).delete();
    
    // Commit transaction
    await trx.commit();
    
    // Return the created order with items
    const orderWithItems = await Order.query()
      .findById(order.id)
      .withGraphFetched('items.product');
      
    return orderWithItems;
  } catch (err) {
    // Rollback transaction in case of error
    await trx.rollback();
    throw err;
  }
};

// Get user's orders
const getUserOrders = async (userId) => {
  return await Order.query()
    .where('user_id', userId)
    .withGraphFetched('items.product')
    .orderBy('created_at', 'desc');
};

// Get order by ID
const getOrderById = async (orderId, userId) => {
  return await Order.query()
    .findById(orderId)
    .where('user_id', userId)
    .withGraphFetched('items.product');
};

module.exports = {
  createOrder,
  getUserOrders,
  getOrderById
};