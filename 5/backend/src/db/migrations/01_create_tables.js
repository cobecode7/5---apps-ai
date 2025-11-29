
exports.up = async function(knex) {
  // Create users table
  await knex.schema.createTable('users', function(table) {
    table.increments('id').primary();
    table.string('name', 150);
    table.string('email', 255).unique();
    table.string('password_hash', 255);
    table.string('phone', 30);
    table.boolean('is_admin').defaultTo(false);
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now()).onUpdate('CURRENT_TIMESTAMP');
  });

  // Create cars table
  await knex.schema.createTable('cars', function(table) {
    table.increments('id').primary();
    table.string('make', 100);
    table.string('model', 100);
    table.integer('year_start');
    table.integer('year_end');
  });

  // Create categories table
  await knex.schema.createTable('categories', function(table) {
    table.increments('id').primary();
    table.string('name', 150);
    table.string('slug', 150);
    table.timestamp('created_at').defaultTo(knex.fn.now());
  });

  // Create products table
  await knex.schema.createTable('products', function(table) {
    table.increments('id').primary();
    table.string('name', 255);
    table.text('description');
    table.string('sku', 100);
    table.decimal('price', 12, 2);
    table.integer('stock').defaultTo(0);
    table.integer('category_id').unsigned().references('id').inTable('categories').onDelete('SET NULL');
    table.string('manufacturer', 150);
    table.text('fit_notes');
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now()).onUpdate('CURRENT_TIMESTAMP');
  });

  // Create product_car_compatibility table
  await knex.schema.createTable('product_car_compatibility', function(table) {
    table.increments('id').primary();
    table.integer('product_id').unsigned().references('id').inTable('products').onDelete('CASCADE');
    table.integer('car_id').unsigned().references('id').inTable('cars').onDelete('CASCADE');
  });

  // Create carts table
  await knex.schema.createTable('carts', function(table) {
    table.increments('id').primary();
    table.integer('user_id').unsigned().references('id').inTable('users').onDelete('CASCADE');
    table.timestamp('created_at').defaultTo(knex.fn.now());
  });

  // Create cart_items table
  await knex.schema.createTable('cart_items', function(table) {
    table.increments('id').primary();
    table.integer('cart_id').unsigned().references('id').inTable('carts').onDelete('CASCADE');
    table.integer('product_id').unsigned().references('id').inTable('products').onDelete('CASCADE');
    table.integer('quantity');
  });

  // Create orders table
  await knex.schema.createTable('orders', function(table) {
    table.increments('id').primary();
    table.integer('user_id').unsigned().references('id').inTable('users').onDelete('SET NULL');
    table.decimal('total_price', 12, 2);
    table.string('status', 50).defaultTo('pending');
    table.timestamp('created_at').defaultTo(knex.fn.now());
  });

  // Create order_items table
  await knex.schema.createTable('order_items', function(table) {
    table.increments('id').primary();
    table.integer('order_id').unsigned().references('id').inTable('orders').onDelete('CASCADE');
    table.integer('product_id').unsigned().references('id').inTable('products').onDelete('SET NULL');
    table.integer('quantity');
    table.decimal('price_at_purchase', 12, 2);
  });
};

exports.down = async function(knex) {
  await knex.schema.dropTable('order_items');
  await knex.schema.dropTable('orders');
  await knex.schema.dropTable('cart_items');
  await knex.schema.dropTable('carts');
  await knex.schema.dropTable('product_car_compatibility');
  await knex.schema.dropTable('products');
  await knex.schema.dropTable('categories');
  await knex.schema.dropTable('cars');
  await knex.schema.dropTable('users');
};