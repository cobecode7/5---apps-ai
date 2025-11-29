<template>
  <div class="bg-white">
    <div class="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
      <div class="px-4 py-6 sm:px-0">
        <div class="flex justify-between items-center">
          <h1 class="text-2xl font-bold text-gray-800">Inventory Management</h1>
        </div>

        <!-- Inventory table -->
        <div class="mt-6 flex flex-col">
          <div class="-my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
            <div class="py-2 align-middle inline-block min-w-full sm:px-6 lg:px-8">
              <div class="shadow overflow-hidden border-b border-gray-200 sm:rounded-lg">
                <table class="min-w-full divide-y divide-gray-200">
                  <thead class="bg-gray-50">
                    <tr>
                      <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Product
                      </th>
                      <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        SKU
                      </th>
                      <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Warehouse
                      </th>
                      <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Available
                      </th>
                      <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Reserved
                      </th>
                      <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Total
                      </th>
                      <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody class="bg-white divide-y divide-gray-200">
                    <tr v-for="stock in inventory" :key="stock.id">
                      <td class="px-6 py-4 whitespace-nowrap">
                        <div class="text-sm font-medium text-gray-900">{{ stock.productName }}</div>
                        <div class="text-sm text-gray-500">{{ stock.category }}</div>
                      </td>
                      <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {{ stock.sku }}
                      </td>
                      <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {{ stock.warehouse }}
                      </td>
                      <td class="px-6 py-4 whitespace-nowrap text-sm">
                        <span 
                          :class="{
                            'text-green-600': stock.available > 10,
                            'text-yellow-600': stock.available <= 10 && stock.available > 5,
                            'text-red-600': stock.available <= 5
                          }"
                        >
                          {{ stock.available }}
                        </span>
                      </td>
                      <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {{ stock.reserved }}
                      </td>
                      <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        {{ stock.total }}
                      </td>
                      <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button
                          @click="adjustStock(stock)"
                          class="text-indigo-600 hover:text-indigo-900"
                        >
                          Adjust
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        <!-- Low Stock Alert -->
        <div class="mt-8">
          <h2 class="text-xl font-semibold text-gray-800">Low Stock Alerts</h2>
          <div class="mt-4 bg-white shadow overflow-hidden sm:rounded-md">
            <ul class="divide-y divide-gray-200">
              <li v-for="alert in lowStockAlerts" :key="alert.id">
                <div class="px-4 py-4 sm:px-6">
                  <div class="flex items-center justify-between">
                    <p class="text-sm font-medium text-red-600 truncate">{{ alert.productName }}</p>
                    <div class="ml-2 flex-shrink-0 flex">
                      <p class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">
                        Only {{ alert.quantity }} left
                      </p>
                    </div>
                  </div>
                  <div class="mt-2 sm:flex sm:justify-between">
                    <div class="sm:flex">
                      <p class="flex items-center text-sm text-gray-500">
                        SKU: {{ alert.sku }}
                      </p>
                    </div>
                    <div class="mt-2 flex items-center text-sm text-gray-500 sm:mt-0">
                      <button
                        @click="reorderProduct(alert)"
                        class="inline-flex items-center px-3 py-1 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                      >
                        Reorder
                      </button>
                    </div>
                  </div>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>

    <!-- Adjust Stock Modal -->
    <div v-if="showAdjustModal" class="fixed z-10 inset-0 overflow-y-auto">
      <div class="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div class="fixed inset-0 transition-opacity" aria-hidden="true">
          <div class="absolute inset-0 bg-gray-500 opacity-75"></div>
        </div>

        <span class="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

        <div class="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full sm:p-6">
          <div>
            <div class="mt-3 sm:mt-5">
              <h3 class="text-lg leading-6 font-medium text-gray-900 text-center">
                Adjust Stock for {{ selectedStock.productName }}
              </h3>
              <div class="mt-4 space-y-4">
                <div>
                  <label for="adjustment-type" class="block text-sm font-medium text-gray-700">Adjustment Type</label>
                  <select 
                    id="adjustment-type" 
                    name="adjustment-type" 
                    v-model="adjustmentType"
                    class="form-input mt-1"
                  >
                    <option value="increase">Increase Stock</option>
                    <option value="decrease">Decrease Stock</option>
                  </select>
                </div>
                <div>
                  <label for="adjustment-quantity" class="block text-sm font-medium text-gray-700">Quantity</label>
                  <div class="mt-1">
                    <input 
                      id="adjustment-quantity" 
                      name="adjustment-quantity" 
                      type="number" 
                      v-model="adjustmentQuantity"
                      class="form-input" 
                    />
                  </div>
                </div>
                <div>
                  <label for="adjustment-reason" class="block text-sm font-medium text-gray-700">Reason</label>
                  <div class="mt-1">
                    <textarea 
                      id="adjustment-reason" 
                      name="adjustment-reason" 
                      rows="3" 
                      v-model="adjustmentReason"
                      class="form-input"
                    ></textarea>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="mt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
            <button
              @click="saveAdjustment"
              class="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-primary-600 text-base font-medium text-white hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 sm:col-start-2 sm:text-sm"
            >
              Save Adjustment
            </button>
            <button
              type="button"
              @click="showAdjustModal = false"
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
  name: 'AdminInventory',
  data() {
    return {
      inventory: [
        {
          id: 1,
          productName: 'Premium Brake Pads',
          sku: 'BP001',
          category: 'Brakes',
          warehouse: 'Main Warehouse',
          available: 15,
          reserved: 5,
          total: 20
        },
        {
          id: 2,
          productName: 'Engine Oil Filter',
          sku: 'EOF23',
          category: 'Engine',
          warehouse: 'Main Warehouse',
          available: 42,
          reserved: 3,
          total: 45
        },
        {
          id: 3,
          productName: 'LED Headlight Assembly',
          sku: 'LHA45',
          category: 'Lighting',
          warehouse: 'Main Warehouse',
          available: 8,
          reserved: 2,
          total: 10
        },
        {
          id: 4,
          productName: 'Spark Plugs Set',
          sku: 'SPS78',
          category: 'Engine',
          warehouse: 'Secondary Warehouse',
          available: 3,
          reserved: 0,
          total: 3
        },
        {
          id: 5,
          productName: 'Air Filter',
          sku: 'AF001',
          category: 'Engine',
          warehouse: 'Secondary Warehouse',
          available: 12,
          reserved: 1,
          total: 13
        }
      ],
      lowStockAlerts: [
        {
          id: 4,
          productName: 'Spark Plugs Set',
          sku: 'SPS78',
          quantity: 3
        }
      ],
      showAdjustModal: false,
      selectedStock: null,
      adjustmentType: 'increase',
      adjustmentQuantity: 0,
      adjustmentReason: ''
    }
  },
  methods: {
    adjustStock(stock) {
      this.selectedStock = stock;
      this.showAdjustModal = true;
      this.adjustmentQuantity = 0;
      this.adjustmentReason = '';
    },
    saveAdjustment() {
      if (this.adjustmentQuantity <= 0) {
        alert('Please enter a valid quantity');
        return;
      }
      
      if (this.adjustmentType === 'decrease' && this.adjustmentQuantity > this.selectedStock.available) {
        alert('Cannot decrease stock more than available quantity');
        return;
      }
      
      // Calculate new values
      let newAvailable = this.selectedStock.available;
      if (this.adjustmentType === 'increase') {
        newAvailable += parseInt(this.adjustmentQuantity);
      } else {
        newAvailable -= parseInt(this.adjustmentQuantity);
      }
      
      // Update inventory
      this.selectedStock.available = newAvailable;
      this.selectedStock.total = newAvailable + this.selectedStock.reserved;
      
      // Update low stock alerts
      const index = this.lowStockAlerts.findIndex(alert => alert.id === this.selectedStock.id);
      if (index !== -1 && newAvailable > 5) {
        // Remove from low stock if adjusted above threshold
        this.lowStockAlerts.splice(index, 1);
      } else if (index === -1 && newAvailable <= 5) {
        // Add to low stock if adjusted below threshold and wasn't already there
        this.lowStockAlerts.push({
          id: this.selectedStock.id,
          productName: this.selectedStock.productName,
          sku: this.selectedStock.sku,
          quantity: newAvailable
        });
      }
      
      this.showAdjustModal = false;
      
      alert(`Stock for ${this.selectedStock.productName} has been updated successfully.`);
    },
    reorderProduct(product) {
      alert(`Reorder request initiated for ${product.productName}`);
      // In a real app, this would create a purchase order
    }
  }
}
</script>