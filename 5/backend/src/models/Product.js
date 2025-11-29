const { Model } = require('objection');

class Product extends Model {
  static get tableName() {
    return 'products';
  }

  static get jsonSchema() {
    return {
      type: 'object',
      required: [],

      properties: {
        id: { type: 'integer' },
        name: { type: 'string', maxLength: 255 },
        description: { type: 'string' },
        sku: { type: 'string', maxLength: 100 },
        price: { type: 'number' },
        stock: { type: 'integer' },
        category_id: { type: 'integer' },
        manufacturer: { type: 'string', maxLength: 150 },
        fit_notes: { type: 'string' },
      },
    };
  }

  static get relationMappings() {
    const Category = require('./Category');
    const Car = require('./Car');
    const CartItem = require('./CartItem');
    const OrderItem = require('./OrderItem');
    const ProductCarCompatibility = require('./ProductCarCompatibility');
    
    return {
      category: {
        relation: Model.BelongsToOneRelation,
        modelClass: Category,
        join: {
          from: 'products.category_id',
          to: 'categories.id'
        }
      },
      compatible_cars: {
        relation: Model.ManyToManyRelation,
        modelClass: Car,
        join: {
          from: 'products.id',
          through: {
            from: 'product_car_compatibility.product_id',
            to: 'product_car_compatibility.car_id'
          },
          to: 'cars.id'
        }
      },
      cart_items: {
        relation: Model.HasManyRelation,
        modelClass: CartItem,
        join: {
          from: 'products.id',
          to: 'cart_items.product_id'
        }
      },
      order_items: {
        relation: Model.HasManyRelation,
        modelClass: OrderItem,
        join: {
          from: 'products.id',
          to: 'order_items.product_id'
        }
      }
    };
  }

  async $beforeInsert() {
    await super.$beforeInsert();
    this.created_at = new Date().toISOString();
  }

  async $beforeUpdate() {
    await super.$beforeUpdate();
    this.updated_at = new Date().toISOString();
  }
}

module.exports = Product;