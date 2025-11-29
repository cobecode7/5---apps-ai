const { 
  getProducts, 
  getProductById, 
  createProduct, 
  updateProduct, 
  deleteProduct,
  checkStock
} = require('../services/products');
const { productSchemas } = require('../middlewares/validation');
const { requireAdmin } = require('../middlewares/auth');

// Get products with filters
const getProductsController = async (req, res) => {
  try {
    // Check if request accepts HTML (for htmx)
    const wantsHtml = req.headers.accept && req.headers.accept.includes('text/html');
    
    // Validate query parameters
    const { error, value } = productSchemas.query.validate(req.query);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const productsData = await getProducts(value);

    // If HTML is requested (htmx), return a partial HTML response
    if (wantsHtml) {
      let html = '<div class="products-grid grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">';
      
      productsData.products.forEach(product => {
        html += `
          <div class="product-card bg-white rounded-lg shadow-md overflow-hidden">
            <div class="p-4">
              <h3 class="font-bold text-lg mb-2">${product.name}</h3>
              <p class="text-gray-600 text-sm mb-2">SKU: ${product.sku}</p>
              <p class="text-gray-700 mb-3">${product.description || 'No description available'}</p>
              <div class="flex justify-between items-center">
                <span class="font-bold text-lg">$${product.price}</span>
                <span class="bg-gray-200 px-2 py-1 rounded text-sm">
                  ${product.stock} in stock
                </span>
              </div>
              <div class="mt-4">
                <button 
                  hx-post="/cart/add" 
                  hx-vals='{"productId": "${product.id}", "qty": 1}' 
                  hx-target="#mini-cart" 
                  hx-swap="innerHTML"
                  class="w-full bg-blue-500 hover:bg-blue-700 text-white py-2 px-4 rounded">
                  Add to Cart
                </button>
              </div>
            </div>
          </div>
        `;
      });
      
      html += '</div>';
      
      // Also include pagination if needed
      const totalPages = Math.ceil(productsData.total / productsData.limit);
      if (totalPages > 1) {
        html += `
          <div class="pagination mt-6 flex justify-center">
            <nav class="flex space-x-2">
        `;
        for (let i = 0; i < totalPages; i++) {
          const offset = i * productsData.limit;
          html += `
            <a 
              href="?limit=${productsData.limit}&offset=${offset}"
              class="px-3 py-1 border rounded ${req.query.offset == offset ? 'bg-blue-500 text-white' : 'hover:bg-gray-200'}"
              hx-get="/products?limit=${productsData.limit}&offset=${offset}"
              hx-target="#product-list"
              hx-swap="innerHTML">
              ${i + 1}
            </a>
          `;
        }
        html += '</nav></div>';
      }
      
      res.send(html);
    } else {
      // JSON response
      res.json(productsData);
    }
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Get a single product by ID
const getProductByIdController = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if request accepts HTML (for htmx)
    const wantsHtml = req.headers.accept && req.headers.accept.includes('text/html');
    
    const product = await getProductById(id);

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // If HTML is requested (htmx), return a partial HTML response
    if (wantsHtml) {
      const html = `
        <div class="product-detail bg-white rounded-lg shadow-md p-6">
          <h1 class="text-2xl font-bold mb-4">${product.name}</h1>
          
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <p class="text-gray-700 mb-2"><span class="font-semibold">SKU:</span> ${product.sku}</p>
              <p class="text-gray-700 mb-2"><span class="font-semibold">Price:</span> $${product.price}</p>
              <p class="text-gray-700 mb-2"><span class="font-semibold">Stock:</span> ${product.stock}</p>
              <p class="text-gray-700 mb-2"><span class="font-semibold">Manufacturer:</span> ${product.manufacturer || 'N/A'}</p>
              <p class="text-gray-700 mb-4"><span class="font-semibold">Category:</span> ${product.category?.name || 'Uncategorized'}</p>
              
              <div class="mb-4">
                <h3 class="font-semibold text-lg mb-2">Description</h3>
                <p class="text-gray-700">${product.description || 'No description available'}</p>
              </div>
              
              ${product.fit_notes ? `
              <div class="mb-4">
                <h3 class="font-semibold text-lg mb-2">Fit Notes</h3>
                <p class="text-gray-700">${product.fit_notes}</p>
              </div>
              ` : ''}
              
              <div class="mb-4">
                <h3 class="font-semibold text-lg mb-2">Compatible Cars</h3>
                <ul class="list-disc pl-5">
                  ${product.compatible_cars && product.compatible_cars.length > 0 
                    ? product.compatible_cars.map(car => `<li>${car.make} ${car.model} (${car.year_start} - ${car.year_end || 'Current'})</li>`).join('')
                    : '<li>No compatibility information available</li>'
                  }
                </ul>
              </div>
            </div>
            
            <div class="flex flex-col items-center">
              <div class="bg-gray-200 border-2 border-dashed rounded-xl w-64 h-64 flex items-center justify-center mb-6">
                Product Image
              </div>
              
              <div class="w-full">
                <div class="flex items-center mb-4">
                  <label for="quantity" class="mr-2">Quantity:</label>
                  <input 
                    type="number" 
                    id="quantity" 
                    name="quantity" 
                    value="1" 
                    min="1" 
                    max="${product.stock}"
                    class="border rounded p-2 w-20"
                  >
                </div>
                
                <button 
                  hx-post="/cart/add" 
                  hx-vals='{"productId": "${product.id}", "qty": 1}' 
                  hx-target="#mini-cart" 
                  hx-swap="innerHTML"
                  class="w-full bg-blue-500 hover:bg-blue-700 text-white py-3 px-4 rounded font-semibold">
                  Add to Cart
                </button>
              </div>
            </div>
          </div>
        </div>
      `;
      
      res.send(html);
    } else {
      // JSON response
      res.json({ product });
    }
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Create a new product (admin only)
const createProductController = async (req, res) => {
  try {
    // Validate request body
    const { error, value } = productSchemas.create.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const product = await createProduct(value);
    res.status(201).json({ product });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Update a product (admin only)
const updateProductController = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Validate request body
    const { error, value } = productSchemas.update.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const product = await updateProduct(id, value);
    
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    res.json({ product });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Delete a product (admin only)
const deleteProductController = async (req, res) => {
  try {
    const { id } = req.params;
    
    const deleted = await deleteProduct(id);
    
    if (deleted === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    res.json({ message: 'Product deleted successfully' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

module.exports = {
  getProductsController,
  getProductByIdController,
  createProductController,
  updateProductController,
  deleteProductController
};