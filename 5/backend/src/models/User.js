const { Model } = require('objection');
const bcrypt = require('bcrypt');

class User extends Model {
  static get tableName() {
    return 'users';
  }

  static get jsonSchema() {
    return {
      type: 'object',
      required: [],

      properties: {
        id: { type: 'integer' },
        name: { type: 'string', maxLength: 150 },
        email: { type: 'string', maxLength: 255 },
        password_hash: { type: 'string', maxLength: 255 },
        phone: { type: 'string', maxLength: 30 },
        is_admin: { type: 'boolean' },
      },
    };
  }

  static get relationMappings() {
    const Cart = require('./Cart');
    const Order = require('./Order');
    
    return {
      cart: {
        relation: Model.HasOneRelation,
        modelClass: Cart,
        join: {
          from: 'users.id',
          to: 'carts.user_id'
        }
      },
      orders: {
        relation: Model.HasManyRelation,
        modelClass: Order,
        join: {
          from: 'users.id',
          to: 'orders.user_id'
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

  async setPassword(password) {
    this.password_hash = await bcrypt.hash(password, 12);
  }

  async verifyPassword(password) {
    if (!this.password_hash) {
      return false;
    }
    return bcrypt.compare(password, this.password_hash);
  }
}

module.exports = User;