const Product = require('../models/Product');
const Category = require('../models/Category');
const Car = require('../models/Car');
const ProductCarCompatibility = require('../models/ProductCarCompatibility');
const { knex } = require('../db');

// Get products with filters
const getProducts = async ({
  category = null,
  make = null,
  model = null,
  q = null,
  price_min = null,
  price_max = null,
  limit = 20,
  offset = 0,
}) => {
  let query = Product.query()
    .withGraphFetched('category')
    .orderBy('created_at', 'desc');

  // Apply filters
  if (category) {
    query = query.where('category_id', category);
  }

  if (q) {
    query = query.where((builder) => {
      builder
        .where('name', 'like', `%${q}%`)
        .orWhere('description', 'like', `%${q}%`)
        .orWhere('manufacturer', 'like', `%${q}%`);
    });
  }

  if (price_min !== null) {
    query = query.where('price', '>=', parseFloat(price_min));
  }

  if (price_max !== null) {
    query = query.where('price', '<=', parseFloat(price_max));
  }

  // If make/model are provided, join with compatibility table
  if (make || model) {
    query = query
      .join('product_car_compatibility', 'products.id', 'product_car_compatibility.product_id')
      .join('cars', 'product_car_compatibility.car_id', 'cars.id');

    if (make) {
      query = query.where('cars.make', 'like', `%${make}%`);
    }
    if (model) {
      query = query.where('cars.model', 'like', `%${model}%`);
    }
  }

  // Get products with pagination
  const products = await query.limit(limit).offset(offset);
  
  // Count total for pagination
  const countQuery = Product.query();
  if (category) {
    countQuery.where('category_id', category);
  }
  if (q) {
    countQuery.where((builder) => {
      builder
        .where('name', 'like', `%${q}%`)
        .orWhere('description', 'like', `%${q}%`)
        .orWhere('manufacturer', 'like', `%${q}%`);
    });
  }
  if (price_min !== null) {
    countQuery.where('price', '>=', parseFloat(price_min));
  }
  if (price_max !== null) {
    countQuery.where('price', '<=', parseFloat(price_max));
  }
  if (make || model) {
    countQuery
      .join('product_car_compatibility', 'products.id', 'product_car_compatibility.product_id')
      .join('cars', 'product_car_compatibility.car_id', 'cars.id');
    if (make) {
      countQuery.where('cars.make', 'like', `%${make}%`);
    }
    if (model) {
      countQuery.where('cars.model', 'like', `%${model}%`);
    }
  }

  const total = await countQuery.count('* as count').first();

  return {
    products,
    total: parseInt(total.count),
    limit,
    offset,
  };
};

// Get product by ID
const getProductById = async (id) => {
  return await Product.query()
    .findById(id)
    .withGraphFetched('[category, compatible_cars]');
};

// Create a new product
const createProduct = async (productData) => {
  const product = await Product.query().insertAndFetch({
    ...productData,
    stock: productData.stock || 0,
  });
  
  return product;
};

// Update a product
const updateProduct = async (id, productData) => {
  const product = await Product.query().patchAndFetchById(id, productData);
  return product;
};

// Delete a product
const deleteProduct = async (id) => {
  const deleted = await Product.query().deleteById(id);
  return deleted;
};

// Check if there's enough stock for a product
const checkStock = async (productId, quantity) => {
  const product = await Product.query().findById(productId);
  if (!product) {
    throw new Error('Product not found');
  }
  if (product.stock < quantity) {
    throw new Error('Not enough stock available');
  }
  return true;
};

// Reduce stock for a product after purchase
const reduceStock = async (productId, qty) => {
  const trx = await knex.transaction();
  try {
    const product = await trx('products').where({ id: productId }).forUpdate().first();
    if (!product) throw new Error('Product not found');
    if (product.stock < qty) throw new Error('Not enough stock');
    
    await trx('products').where({ id: productId }).update({
      stock: product.stock - qty
    });
    
    await trx.commit();
    return true;
  } catch (err) {
    await trx.rollback();
    throw err;
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  checkStock,
  reduceStock,
};