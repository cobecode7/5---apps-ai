const { Model } = require('objection');

class CartItem extends Model {
  static get tableName() {
    return 'cart_items';
  }

  static get jsonSchema() {
    return {
      type: 'object',
      required: [],

      properties: {
        id: { type: 'integer' },
        cart_id: { type: 'integer' },
        product_id: { type: 'integer' },
        quantity: { type: 'integer' },
      },
    };
  }

  static get relationMappings() {
    const Cart = require('./Cart');
    const Product = require('./Product');
    
    return {
      cart: {
        relation: Model.BelongsToOneRelation,
        modelClass: Cart,
        join: {
          from: 'cart_items.cart_id',
          to: 'carts.id'
        }
      },
      product: {
        relation: Model.BelongsToOneRelation,
        modelClass: Product,
        join: {
          from: 'cart_items.product_id',
          to: 'products.id'
        }
      }
    };
  }
}

module.exports = CartItem;