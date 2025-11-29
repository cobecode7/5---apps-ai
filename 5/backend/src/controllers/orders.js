const { 
  createOrder,
  getUserOrders,
  getOrderById
} = require('../services/orders');
const { orderSchemas } = require('../middlewares/validation');

// Create a new order
const createOrderController = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Validate request body
    const { error, value } = orderSchemas.create.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const { shipping_address, payment_method } = value;
    
    const order = await createOrder(userId, shipping_address, payment_method);
    res.status(201).json({ order });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Get user's orders
const getUserOrdersController = async (req, res) => {
  try {
    const userId = req.user.id;
    
    const orders = await getUserOrders(userId);
    res.json({ orders });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Get order by ID
const getOrderByIdController = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    
    const order = await getOrderById(parseInt(id), userId);
    
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    
    res.json({ order });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

module.exports = {
  createOrderController,
  getUserOrdersController,
  getOrderByIdController
};