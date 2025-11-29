const Joi = require('joi');

// User validation schemas
const userSchemas = {
  register: Joi.object({
    name: Joi.string().max(150).required(),
    email: Joi.string().email().max(255).required(),
    password: Joi.string().min(8).required(),
    phone: Joi.string().max(30).optional(),
  }),
  login: Joi.object({
    email: Joi.string().email().max(255).required(),
    password: Joi.string().min(8).required(),
  }),
};

// Product validation schemas
const productSchemas = {
  create: Joi.object({
    name: Joi.string().max(255).required(),
    description: Joi.string().optional(),
    sku: Joi.string().max(100).required(),
    price: Joi.number().positive().required(),
    stock: Joi.number().integer().min(0).default(0),
    category_id: Joi.number().integer().optional(),
    manufacturer: Joi.string().max(150).optional(),
    fit_notes: Joi.string().optional(),
  }),
  update: Joi.object({
    name: Joi.string().max(255).optional(),
    description: Joi.string().optional(),
    sku: Joi.string().max(100).optional(),
    price: Joi.number().positive().optional(),
    stock: Joi.number().integer().min(0).optional(),
    category_id: Joi.number().integer().optional(),
    manufacturer: Joi.string().max(150).optional(),
    fit_notes: Joi.string().optional(),
  }),
  query: Joi.object({
    category: Joi.number().integer().optional(),
    make: Joi.string().optional(),
    model: Joi.string().optional(),
    q: Joi.string().optional(), // Search query
    price_min: Joi.number().min(0).optional(),
    price_max: Joi.number().min(0).optional(),
    limit: Joi.number().integer().min(1).max(100).default(20),
    offset: Joi.number().integer().min(0).default(0),
  }),
};

// Car validation schemas
const carSchemas = {
  create: Joi.object({
    make: Joi.string().max(100).required(),
    model: Joi.string().max(100).required(),
    year_start: Joi.number().integer().min(1900).max(2100).required(),
    year_end: Joi.number().integer().min(1900).max(2100).optional(),
  }),
  update: Joi.object({
    make: Joi.string().max(100).optional(),
    model: Joi.string().max(100).optional(),
    year_start: Joi.number().integer().min(1900).max(2100).optional(),
    year_end: Joi.number().integer().min(1900).max(2100).optional(),
  }),
  query: Joi.object({
    make: Joi.string().optional(),
    model: Joi.string().optional(),
  }),
};

// Cart validation schemas
const cartSchemas = {
  addItem: Joi.object({
    productId: Joi.number().integer().required(),
    qty: Joi.number().integer().min(1).required(),
  }),
};

// Order validation schemas
const orderSchemas = {
  create: Joi.object({
    shipping_address: Joi.object({
      street: Joi.string().required(),
      city: Joi.string().required(),
      state: Joi.string().required(),
      zip: Joi.string().required(),
      country: Joi.string().required(),
    }).required(),
    payment_method: Joi.string().required(),
  }),
};

module.exports = {
  userSchemas,
  productSchemas,
  carSchemas,
  cartSchemas,
  orderSchemas,
};