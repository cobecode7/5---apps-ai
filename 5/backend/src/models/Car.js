const { Model } = require('objection');

class Car extends Model {
  static get tableName() {
    return 'cars';
  }

  static get jsonSchema() {
    return {
      type: 'object',
      required: [],

      properties: {
        id: { type: 'integer' },
        make: { type: 'string', maxLength: 100 },
        model: { type: 'string', maxLength: 100 },
        year_start: { type: 'integer' },
        year_end: { type: 'integer' },
      },
    };
  }

  static get relationMappings() {
    const Product = require('./Product');
    const ProductCarCompatibility = require('./ProductCarCompatibility');
    
    return {
      compatible_products: {
        relation: Model.ManyToManyRelation,
        modelClass: Product,
        join: {
          from: 'cars.id',
          through: {
            from: 'product_car_compatibility.car_id',
            to: 'product_car_compatibility.product_id'
          },
          to: 'products.id'
        }
      }
    };
  }
}

module.exports = Car;