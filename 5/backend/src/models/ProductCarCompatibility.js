const { Model } = require('objection');

class ProductCarCompatibility extends Model {
  static get tableName() {
    return 'product_car_compatibility';
  }

  static get jsonSchema() {
    return {
      type: 'object',
      required: [],

      properties: {
        id: { type: 'integer' },
        product_id: { type: 'integer' },
        car_id: { type: 'integer' },
      },
    };
  }

  static get relationMappings() {
    const Product = require('./Product');
    const Car = require('./Car');
    
    return {
      product: {
        relation: Model.BelongsToOneRelation,
        modelClass: Product,
        join: {
          from: 'product_car_compatibility.product_id',
          to: 'products.id'
        }
      },
      car: {
        relation: Model.BelongsToOneRelation,
        modelClass: Car,
        join: {
          from: 'product_car_compatibility.car_id',
          to: 'cars.id'
        }
      }
    };
  }
}

module.exports = ProductCarCompatibility;