<template>
  <div class="bg-white">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="sm:flex sm:items-center">
        <div class="sm:flex-auto">
          <h1 class="text-xl font-semibold text-gray-900">Inventory Management</h1>
          <p class="mt-2 text-sm text-gray-700">Manage your gold inventory with details on weight, karat, and availability.</p>
        </div>
        <div class="mt-4 sm:mt-0 sm:ml-16 sm:flex-none">
          <button
            @click="showAddItemModal = true"
            type="button"
            class="inline-flex items-center justify-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 sm:w-auto"
          >
            Add Inventory Item
          </button>
        </div>
      </div>

      <!-- Inventory Summary -->
      <div class="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div class="bg-white overflow-hidden shadow rounded-lg">
          <div class="px-4 py-5 sm:p-6">
            <div class="flex items-center">
              <div class="flex-shrink-0 bg-indigo-500 rounded-md p-3">
                <svg class="h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                </svg>
              </div>
              <div class="ml-5 w-0 flex-1">
                <dt class="text-sm font-medium text-gray-500 truncate">Total Items</dt>
                <dd class="text-lg font-medium text-gray-900">{{ inventorySummary.total_items }}</dd>
              </div>
            </div>
          </div>
        </div>

        <div class="bg-white overflow-hidden shadow rounded-lg">
          <div class="px-4 py-5 sm:p-6">
            <div class="flex items-center">
              <div class="flex-shrink-0 bg-green-500 rounded-md p-3">
                <svg class="h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div class="ml-5 w-0 flex-1">
                <dt class="text-sm font-medium text-gray-500 truncate">Available Items</dt>
                <dd class="text-lg font-medium text-gray-900">{{ inventorySummary.available_items }}</dd>
              </div>
            </div>
          </div>
        </div>

        <div class="bg-white overflow-hidden shadow rounded-lg">
          <div class="px-4 py-5 sm:p-6">
            <div class="flex items-center">
              <div class="flex-shrink-0 bg-yellow-500 rounded-md p-3">
                <svg class="h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div class="ml-5 w-0 flex-1">
                <dt class="text-sm font-medium text-gray-500 truncate">Reserved Items</dt>
                <dd class="text-lg font-medium text-gray-900">{{ reservedItemsCount }}</dd>
              </div>
            </div>
          </div>
        </div>

        <div class="bg-white overflow-hidden shadow rounded-lg">
          <div class="px-4 py-5 sm:p-6">
            <div class="flex items-center">
              <div class="flex-shrink-0 bg-purple-500 rounded-md p-3">
                <svg class="h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div class="ml-5 w-0 flex-1">
                <dt class="text-sm font-medium text-gray-500 truncate">Total Value</dt>
                <dd class="text-lg font-medium text-gray-900">{{ formatPrice(inventorySummary.total_gold_value) }}</dd>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Inventory Filter -->
      <div class="mt-8 flex flex-col">
        <div class="-my-2 -mx-4 overflow-x-auto sm:-mx-6 lg:-mx-8">
          <div class="inline-block min-w-full py-2 align-middle md:px-6 lg:px-8">
            <div class="relative">
              <div class="absolute inset-0 flex items-center">
                <div class="w-full border-t border-gray-300"></div>
              </div>
              <div class="relative flex justify-between">
                <div class="relative w-64">
                  <input 
                    type="text" 
                    v-model="searchTerm" 
                    placeholder="Search inventory..." 
                    class="block w-full rounded-md border-gray-300 pr-12 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                  >
                  <div class="absolute inset-y-0 right-0 flex py-1.5 pr-1.5">
                    <kbd class="inline-flex items-center rounded border border-gray-200 px-2 text-xs font-sans font-medium text-gray-400">Enter</kbd>
                  </div>
                </div>
                <div class="flex items-center space-x-4">
                  <div class="flex items-center">
                    <label for="status-filter" class="mr-2 block text-sm font-medium text-gray-700">Status</label>
                    <select 
                      id="status-filter" 
                      v-model="statusFilter"
                      class="rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                    >
                      <option value="">All Statuses</option>
                      <option value="available">Available</option>
                      <option value="reserved">Reserved</option>
                      <option value="sold">Sold</option>
                      <option value="damaged">Damaged</option>
                      <option value="on_hold">On Hold</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            <!-- Inventory Table -->
            <div class="mt-4 overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
              <table class="min-w-full divide-y divide-gray-300">
                <thead class="bg-gray-50">
                  <tr>
                    <th scope="col" class="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6">Serial #</th>
                    <th scope="col" class="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Product Name</th>
                    <th scope="col" class="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Weight (g)</th>
                    <th scope="col" class="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Karat</th>
                    <th scope="col" class="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Value (SAR)</th>
                    <th scope="col" class="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Location</th>
                    <th scope="col" class="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Status</th>
                    <th scope="col" class="relative py-3.5 pl-3 pr-4 sm:pr-6">
                      <span class="sr-only">Edit</span>
                    </th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-gray-200 bg-white">
                  <tr v-for="item in filteredInventory" :key="item.id">
                    <td class="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">{{ item.serial_number }}</td>
                    <td class="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{{ item.product.name }}</td>
                    <td class="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{{ item.actual_weight }}g</td>
                    <td class="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{{ item.product.purity_karat }}K</td>
                    <td class="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{{ formatPrice(item.current_value) }}</td>
                    <td class="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{{ item.location }}</td>
                    <td class="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                      <span :class="getStatusClass(item.status)" class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium">
                        {{ item.status }}
                      </span>
                    </td>
                    <td class="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                      <button 
                        @click="editItem(item)"
                        class="text-indigo-600 hover:text-indigo-900 mr-4"
                      >
                        Edit
                      </button>
                      <button 
                        @click="deleteItem(item.id)"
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

    <!-- Add/Edit Item Modal -->
    <div v-if="showAddItemModal" class="fixed z-10 inset-0 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
      <div class="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true"></div>

        <span class="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

        <div class="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full sm:p-6">
          <div>
            <div class="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-indigo-100">
              <svg class="h-6 w-6 text-indigo-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
            </div>
            <div class="mt-3 text-center sm:mt-5">
              <h3 class="text-lg leading-6 font-medium text-gray-900" id="modal-title">
                {{ editingItem ? 'Edit Inventory Item' : 'Add New Inventory Item' }}
              </h3>
              <div class="mt-2">
                <form class="space-y-4">
                  <div>
                    <label for="product" class="block text-sm font-medium text-gray-700">Product</label>
                    <select 
                      id="product" 
                      v-model="form.product_id"
                      class="mt-1 block w-full bg-white border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    >
                      <option v-for="product in products" :key="product.id" :value="product.id">
                        {{ product.name }}
                      </option>
                    </select>
                  </div>

                  <div>
                    <label for="serial_number" class="block text-sm font-medium text-gray-700">Serial Number</label>
                    <input 
                      type="text" 
                      name="serial_number" 
                      id="serial_number" 
                      v-model="form.serial_number"
                      class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    >
                  </div>

                  <div>
                    <label for="actual_weight" class="block text-sm font-medium text-gray-700">Actual Weight (grams)</label>
                    <input 
                      type="number" 
                      name="actual_weight" 
                      id="actual_weight" 
                      v-model="form.actual_weight"
                      step="0.001"
                      class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    >
                  </div>

                  <div>
                    <label for="purchase_price" class="block text-sm font-medium text-gray-700">Purchase Price (SAR)</label>
                    <input 
                      type="number" 
                      name="purchase_price" 
                      id="purchase_price" 
                      v-model="form.purchase_price"
                      step="0.01"
                      class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    >
                  </div>

                  <div>
                    <label for="location" class="block text-sm font-medium text-gray-700">Location</label>
                    <input 
                      type="text" 
                      name="location" 
                      id="location" 
                      v-model="form.location"
                      class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    >
                  </div>

                  <div>
                    <label for="status" class="block text-sm font-medium text-gray-700">Status</label>
                    <select 
                      id="status" 
                      v-model="form.status"
                      class="mt-1 block w-full bg-white border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    >
                      <option value="available">Available</option>
                      <option value="reserved">Reserved</option>
                      <option value="sold">Sold</option>
                      <option value="damaged">Damaged</option>
                      <option value="on_hold">On Hold</option>
                    </select>
                  </div>
                </form>
              </div>
            </div>
          </div>
          <div class="mt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
            <button
              type="button"
              @click="saveItem"
              class="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:col-start-2 sm:text-sm"
            >
              {{ editingItem ? 'Update Item' : 'Add Item' }}
            </button>
            <button
              type="button"
              @click="closeModal"
              class="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:col-start-1 sm:text-sm"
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
import { ref, computed, onMounted } from 'vue'
import { inventoryAPI, productsAPI } from '../services/api'

export default {
  name: 'InventoryManagementView',
  setup() {
    const inventory = ref([])
    const products = ref([])
    const showAddItemModal = ref(false)
    const editingItem = ref(null)
    
    // Form data for adding/editing inventory items
    const form = ref({
      product_id: '',
      serial_number: '',
      actual_weight: null,
      purchase_price: null,
      location: '',
      status: 'available'
    })
    
    // Filters
    const searchTerm = ref('')
    const statusFilter = ref('')
    
    // Summary data
    const inventorySummary = ref({
      total_items: 0,
      available_items: 0,
      total_gold_value: 0
    })
    
    // Fetch all inventory items
    const fetchInventory = async () => {
      try {
        const response = await inventoryAPI.getInventoryItems()
        inventory.value = response.data.results || []
      } catch (err) {
        console.error('Error fetching inventory:', err)
      }
    }
    
    // Fetch products to populate the dropdown
    const fetchProducts = async () => {
      try {
        const response = await productsAPI.getProducts()
        products.value = response.data.results || []
      } catch (err) {
        console.error('Error fetching products:', err)
      }
    }
    
    // Fetch inventory summary
    const fetchInventorySummary = async () => {
      try {
        const response = await inventoryAPI.getInventorySummary()
        inventorySummary.value = response.data
      } catch (err) {
        console.error('Error fetching inventory summary:', err)
      }
    }
    
    // Computed property to filter inventory based on search and status
    const filteredInventory = computed(() => {
      let result = [...inventory.value]
      
      // Apply search filter
      if (searchTerm.value) {
        const query = searchTerm.value.toLowerCase()
        result = result.filter(item => 
          item.serial_number.toLowerCase().includes(query) ||
          item.product.name.toLowerCase().includes(query) ||
          item.location.toLowerCase().includes(query)
        )
      }
      
      // Apply status filter
      if (statusFilter.value) {
        result = result.filter(item => item.status === statusFilter.value)
      }
      
      return result
    })
    
    // Computed property for reserved items count
    const reservedItemsCount = computed(() => {
      return inventory.value.filter(item => item.status === 'reserved').length
    })
    
    // Status badge classes
    const getStatusClass = (status) => {
      const statusClasses = {
        available: 'bg-green-100 text-green-800',
        reserved: 'bg-yellow-100 text-yellow-800',
        sold: 'bg-blue-100 text-blue-800',
        damaged: 'bg-red-100 text-red-800',
        on_hold: 'bg-gray-100 text-gray-800'
      }
      return statusClasses[status] || 'bg-gray-100 text-gray-800'
    }
    
    // Open modal to add a new item
    const openAddItemModal = () => {
      editingItem.value = null
      form.value = {
        product_id: '',
        serial_number: '',
        actual_weight: null,
        purchase_price: null,
        location: '',
        status: 'available'
      }
      showAddItemModal.value = true
    }
    
    // Open modal to edit an existing item
    const editItem = (item) => {
      editingItem.value = item
      form.value = {
        product_id: item.product.id,
        serial_number: item.serial_number,
        actual_weight: item.actual_weight,
        purchase_price: item.purchase_price,
        location: item.location,
        status: item.status
      }
      showAddItemModal.value = true
    }
    
    // Save (add or update) an item
    const saveItem = async () => {
      try {
        if (editingItem.value) {
          // Update existing item
          await inventoryAPI.updateInventoryItem(editingItem.value.id, form.value)
        } else {
          // Create new item
          await inventoryAPI.createInventoryItem(form.value)
        }

        // Refresh the inventory list
        await fetchInventory()
        await fetchInventorySummary()

        // Close the modal
        closeModal()
      } catch (err) {
        console.error('Error saving inventory item:', err)
        alert('Failed to save inventory item. Please try again.')
      }
    }
    
    // Delete an item
    const deleteItem = async (id) => {
      if (confirm('Are you sure you want to delete this inventory item?')) {
        try {
          await inventoryAPI.deleteInventoryItem(id)
          // Refresh the inventory list
          await fetchInventory()
          await fetchInventorySummary()
        } catch (err) {
          console.error('Error deleting inventory item:', err)
          alert('Failed to delete inventory item. Please try again.')
        }
      }
    }
    
    // Close modal
    const closeModal = () => {
      showAddItemModal.value = false
      editingItem.value = null
    }
    
    // Format price with currency
    const formatPrice = (price) => {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'SAR',
      }).format(price)
    }
    
    onMounted(async () => {
      await fetchInventory()
      await fetchProducts()
      await fetchInventorySummary()
    })
    
    return {
      inventory,
      products,
      showAddItemModal,
      editingItem,
      form,
      searchTerm,
      statusFilter,
      inventorySummary,
      filteredInventory,
      reservedItemsCount,
      getStatusClass,
      openAddItemModal,
      editItem,
      saveItem,
      deleteItem,
      closeModal,
      formatPrice
    }
  }
}
</script>