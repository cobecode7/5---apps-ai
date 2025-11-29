<template>
  <div class="bg-white">
    <div class="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
      <div class="px-4 py-6 sm:px-0">
        <div class="flex justify-between items-center">
          <h1 class="text-2xl font-bold text-gray-800">Manage Products</h1>
          <button
            @click="showAddProductModal = true"
            class="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
          >
            Add Product
          </button>
        </div>

        <!-- Products table -->
        <div class="mt-6 flex flex-col">
          <div class="-my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
            <div class="py-2 align-middle inline-block min-w-full sm:px-6 lg:px-8">
              <div class="shadow overflow-hidden border-b border-gray-200 sm:rounded-lg">
                <table class="min-w-full divide-y divide-gray-200">
                  <thead class="bg-gray-50">
                    <tr>
                      <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Name
                      </th>
                      <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Category
                      </th>
                      <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Price
                      </th>
                      <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Stock
                      </th>
                      <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody class="bg-white divide-y divide-gray-200">
                    <tr v-for="product in products" :key="product.id">
                      <td class="px-6 py-4 whitespace-nowrap">
                        <div class="text-sm font-medium text-gray-900">{{ product.title }}</div>
                        <div class="text-sm text-gray-500">{{ product.sku }}</div>
                      </td>
                      <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {{ product.category }}
                      </td>
                      <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {{ formatPrice(product.price) }} SAR
                      </td>
                      <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <span 
                          :class="{
                            'text-green-600': product.stock > 10,
                            'text-yellow-600': product.stock <= 10 && product.stock > 5,
                            'text-red-600': product.stock <= 5
                          }"
                        >
                          {{ product.stock }} in stock
                        </span>
                      </td>
                      <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button
                          @click="editProduct(product)"
                          class="text-indigo-600 hover:text-indigo-900 mr-3"
                        >
                          Edit
                        </button>
                        <button
                          @click="deleteProduct(product.id)"
                          class="text-red-600 hover:text-red-900"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Add/Edit Product Modal -->
    <div v-if="showAddProductModal" class="fixed z-10 inset-0 overflow-y-auto">
      <div class="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div class="fixed inset-0 transition-opacity" aria-hidden="true">
          <div class="absolute inset-0 bg-gray-500 opacity-75"></div>
        </div>

        <span class="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

        <div class="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full sm:p-6">
          <div>
            <div class="mt-3 sm:mt-5">
              <h3 class="text-lg leading-6 font-medium text-gray-900 text-center">
                {{ editingProduct ? 'Edit Product' : 'Add New Product' }}
              </h3>
              <div class="mt-4 space-y-4">
                <div>
                  <label for="product-name" class="block text-sm font-medium text-gray-700">Product Name</label>
                  <div class="mt-1">
                    <input 
                      id="product-name" 
                      name="name" 
                      type="text" 
                      v-model="productForm.title"
                      class="form-input" 
                    />
                  </div>
                </div>
                <div>
                  <label for="product-description" class="block text-sm font-medium text-gray-700">Description</label>
                  <div class="mt-1">
                    <textarea 
                      id="product-description" 
                      name="description" 
                      rows="3" 
                      v-model="productForm.description"
                      class="form-input"
                    ></textarea>
                  </div>
                </div>
                <div class="grid grid-cols-2 gap-4">
                  <div>
                    <label for="product-category" class="block text-sm font-medium text-gray-700">Category</label>
                    <div class="mt-1">
                      <select 
                        id="product-category" 
                        name="category" 
                        v-model="productForm.categoryId"
                        class="form-input"
                      >
                        <option value="">Select a category</option>
                        <option v-for="category in categories" :key="category.id" :value="category.id">{{ category.name }}</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label for="product-sku" class="block text-sm font-medium text-gray-700">SKU</label>
                    <div class="mt-1">
                      <input 
                        id="product-sku" 
                        name="sku" 
                        type="text" 
                        v-model="productForm.sku"
                        class="form-input" 
                      />
                    </div>
                  </div>
                </div>
                <div class="grid grid-cols-2 gap-4">
                  <div>
                    <label for="product-price" class="block text-sm font-medium text-gray-700">Price (SAR)</label>
                    <div class="mt-1">
                      <input 
                        id="product-price" 
                        name="price" 
                        type="number" 
                        step="0.01" 
                        v-model="productForm.price"
                        class="form-input" 
                      />
                    </div>
                  </div>
                  <div>
                    <label for="product-stock" class="block text-sm font-medium text-gray-700">Stock Quantity</label>
                    <div class="mt-1">
                      <input 
                        id="product-stock" 
                        name="stock" 
                        type="number" 
                        v-model="productForm.stock"
                        class="form-input" 
                      />
                    </div>
                  </div>
                </div>
                <div>
                  <label for="product-weight" class="block text-sm font-medium text-gray-700">Weight (kg)</label>
                  <div class="mt-1">
                    <input 
                      id="product-weight" 
                      name="weight" 
                      type="number" 
                      step="0.01" 
                      v-model="productForm.weight"
                      class="form-input" 
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="mt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
            <button
              @click="saveProduct"
              class="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-primary-600 text-base font-medium text-white hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 sm:col-start-2 sm:text-sm"
            >
              {{ editingProduct ? 'Update' : 'Create' }}
            </button>
            <button
              type="button"
              @click="showAddProductModal = false"
              class="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 sm:mt-0 sm:col-start-1 sm:text-sm"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'AdminProducts',
  data() {
    return {
      showAddProductModal: false,
      editingProduct: false,
      productForm: {
        title: '',
        description: '',
        categoryId: '',
        sku: '',
        price: 0,
        stock: 0,
        weight: 0
      },
      products: [
        {
          id: 1,
          title: 'Premium Brake Pads',
          sku: 'BP001',
          category: 'Brakes',
          price: 249.99,
          stock: 15,
          weight: 1.2
        },
        {
          id: 2,
          title: 'Engine Oil Filter',
          sku: 'EOF23',
          category: 'Engine',
          price: 49.50,
          stock: 42,
          weight: 0.3
        },
        {
          id: 3,
          title: 'LED Headlight Assembly',
          sku: 'LHA45',
          category: 'Lighting',
          price: 599.00,
          stock: 8,
          weight: 3.5
        }
      ],
      categories: [
        { id: 1, name: 'Engine' },
        { id: 2, name: 'Brakes' },
        { id: 3, name: 'Suspension' },
        { id: 4, name: 'Lighting' },
        { id: 5, name: 'Exhaust' },
        { id: 6, name: 'Electrical' }
      ]
    }
  },
  methods: {
    formatPrice(price) {
      return new Intl.NumberFormat('en-SA', {
        style: 'currency',
        currency: 'SAR'
      }).format(price);
    },
    editProduct(product) {
      this.editingProduct = true;
      this.productForm = { ...product };
      this.showAddProductModal = true;
    },
    saveProduct() {
      if (this.editingProduct) {
        // Update existing product
        const index = this.products.findIndex(p => p.id === this.productForm.id);
        if (index !== -1) {
          this.products[index] = { ...this.productForm };
        }
      } else {
        // Add new product
        const newProduct = {
          ...this.productForm,
          id: this.products.length + 1
        };
        this.products.push(newProduct);
      }
      
      this.showAddProductModal = false;
      this.resetForm();
    },
    deleteProduct(productId) {
      if (confirm('Are you sure you want to delete this product?')) {
        this.products = this.products.filter(p => p.id !== productId);
      }
    },
    resetForm() {
      this.productForm = {
        title: '',
        description: '',
        categoryId: '',
        sku: '',
        price: 0,
        stock: 0,
        weight: 0
      };
      this.editingProduct = false;
    }
  }
}
</script>