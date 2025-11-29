const { Model } = require('objection');

class Order extends Model {
  static get tableName() {
    return 'orders';
  }

  static get jsonSchema() {
    return {
      type: 'object',
      required: [],

      properties: {
        id: { type: 'integer' },
        user_id: { type: 'integer' },
        total_price: { type: 'number' },
        status: { type: 'string', maxLength: 50 },
      },
    };
  }

  static get relationMappings() {
    const User = require('./User');
    const OrderItem = require('./OrderItem');
    
    return {
      user: {
        relation: Model.BelongsToOneRelation,
        modelClass: User,
        join: {
          from: 'orders.user_id',
          to: 'users.id'
        }
      },
      items: {
        relation: Model.HasManyRelation,
        modelClass: OrderItem,
        join: {
          from: 'orders.id',
          to: 'order_items.order_id'
        }
      }
    };
  }

  async $beforeInsert() {
    await super.$beforeInsert();
    this.created_at = new Date().toISOString();
  }
}

module.exports = Order;