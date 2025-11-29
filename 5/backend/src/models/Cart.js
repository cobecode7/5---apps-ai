const { Model } = require('objection');

class Cart extends Model {
  static get tableName() {
    return 'carts';
  }

  static get jsonSchema() {
    return {
      type: 'object',
      required: [],

      properties: {
        id: { type: 'integer' },
        user_id: { type: 'integer' },
      },
    };
  }

  static get relationMappings() {
    const User = require('./User');
    const CartItem = require('./CartItem');
    
    return {
      user: {
        relation: Model.BelongsToOneRelation,
        modelClass: User,
        join: {
          from: 'carts.user_id',
          to: 'users.id'
        }
      },
      items: {
        relation: Model.HasManyRelation,
        modelClass: CartItem,
        join: {
          from: 'carts.id',
          to: 'cart_items.cart_id'
        }
      }
    };
  }

  async $beforeInsert() {
    await super.$beforeInsert();
    this.created_at = new Date().toISOString();
  }
}

module.exports = Cart;