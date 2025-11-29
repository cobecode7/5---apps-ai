const Car = require('../models/Car');

// Get all cars with optional filters
const getCars = async ({ make = null, model = null }) => {
  let query = Car.query();

  if (make) {
    query = query.where('make', 'like', `%${make}%`);
  }
  if (model) {
    query = query.where('model', 'like', `%${model}%`);
  }

  return await query.orderBy('make').orderBy('model');
};

// Create a new car
const createCar = async (carData) => {
  const car = await Car.query().insertAndFetch(carData);
  return car;
};

// Get car by ID
const getCarById = async (id) => {
  return await Car.query().findById(id);
};

// Update a car
const updateCar = async (id, carData) => {
  return await Car.query().patchAndFetchById(id, carData);
};

// Delete a car
const deleteCar = async (id) => {
  return await Car.query().deleteById(id);
};

module.exports = {
  getCars,
  createCar,
  getCarById,
  updateCar,
  deleteCar
};