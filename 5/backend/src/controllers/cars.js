const { 
  getCars,
  createCar,
  getCarById,
  updateCar,
  deleteCar
} = require('../services/cars');
const { carSchemas } = require('../middlewares/validation');
const { requireAdmin } = require('../middlewares/auth');

// Get all cars with optional filters
const getCarsController = async (req, res) => {
  try {
    // Validate query parameters
    const { error, value } = carSchemas.query.validate(req.query);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const cars = await getCars(value);
    res.json({ cars });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Create a new car (admin only)
const createCarController = async (req, res) => {
  try {
    // Validate request body
    const { error, value } = carSchemas.create.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const car = await createCar(value);
    res.status(201).json({ car });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Get car by ID
const getCarByIdController = async (req, res) => {
  try {
    const { id } = req.params;
    const car = await getCarById(id);
    
    if (!car) {
      return res.status(404).json({ error: 'Car not found' });
    }
    
    res.json({ car });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Update a car (admin only)
const updateCarController = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate request body
    const { error, value } = carSchemas.update.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const car = await updateCar(id, value);

    if (!car) {
      return res.status(404).json({ error: 'Car not found' });
    }

    res.json({ car });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Delete a car (admin only)
const deleteCarController = async (req, res) => {
  try {
    const { id } = req.params;
    
    const deleted = await deleteCar(id);
    
    if (deleted === 0) {
      return res.status(404).json({ error: 'Car not found' });
    }
    
    res.json({ message: 'Car deleted successfully' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

module.exports = {
  getCarsController,
  createCarController,
  getCarByIdController,
  updateCarController,
  deleteCarController
};