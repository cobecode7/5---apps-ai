const { Model } = require('objection');

class Category extends Model {
  static get tableName() {
    return 'categories';
  }

  static get jsonSchema() {
    return {
      type: 'object',
      required: [],

      properties: {
        id: { type: 'integer' },
        name: { type: 'string', maxLength: 150 },
        slug: { type: 'string', maxLength: 150 },
      },
    };
  }

  static get relationMappings() {
    const Product = require('./Product');
    
    return {
      products: {
        relation: Model.HasManyRelation,
        modelClass: Product,
        join: {
          from: 'categories.id',
          to: 'products.category_id'
        }
      }
    };
  }

  async $beforeInsert() {
    await super.$beforeInsert();
    this.created_at = new Date().toISOString();
  }
}

module.exports = Category;