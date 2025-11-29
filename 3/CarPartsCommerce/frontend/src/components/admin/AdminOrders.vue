<template>
  <div class="bg-white">
    <div class="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
      <div class="px-4 py-6 sm:px-0">
        <div class="flex justify-between items-center">
          <h1 class="text-2xl font-bold text-gray-800">Manage Orders</h1>
        </div>

        <!-- Orders table -->
        <div class="mt-6 flex flex-col">
          <div class="-my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
            <div class="py-2 align-middle inline-block min-w-full sm:px-6 lg:px-8">
              <div class="shadow overflow-hidden border-b border-gray-200 sm:rounded-lg">
                <table class="min-w-full divide-y divide-gray-200">
                  <thead class="bg-gray-50">
                    <tr>
                      <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Order ID
                      </th>
                      <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Customer
                      </th>
                      <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Total
                      </th>
                      <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date
                      </th>
                      <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody class="bg-white divide-y divide-gray-200">
                    <tr v-for="order in orders" :key="order.id">
                      <td class="px-6 py-4 whitespace-nowrap">
                        <div class="text-sm font-medium text-gray-900">#{{ order.id }}</div>
                      </td>
                      <td class="px-6 py-4 whitespace-nowrap">
                        <div class="text-sm text-gray-900">{{ order.customerName }}</div>
                        <div class="text-sm text-gray-500">{{ order.customerEmail }}</div>
                      </td>
                      <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {{ formatPrice(order.total) }} SAR
                      </td>
                      <td class="px-6 py-4 whitespace-nowrap text-sm">
                        <span 
                          :class="{
                            'px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800': order.status === 'pending',
                            'px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800': order.status === 'processing',
                            'px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-purple-100 text-purple-800': order.status === 'shipped',
                            'px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800': order.status === 'completed',
                            'px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800': order.status === 'cancelled'
                          }"
                        >
                          {{ order.status }}
                        </span>
                      </td>
                      <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {{ formatDate(order.date) }}
                      </td>
                      <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button
                          @click="viewOrder(order)"
                          class="text-indigo-600 hover:text-indigo-900 mr-3"
                        >
                          View
                        </button>
                        <button
                          v-if="order.status !== 'completed' && order.status !== 'cancelled'"
                          @click="updateOrderStatus(order)"
                          class="text-green-600 hover:text-green-900"
                        >
                          Update Status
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

    <!-- Order Details Modal -->
    <div v-if="showOrderModal" class="fixed z-10 inset-0 overflow-y-auto">
      <div class="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div class="fixed inset-0 transition-opacity" aria-hidden="true">
          <div class="absolute inset-0 bg-gray-500 opacity-75"></div>
        </div>

        <span class="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

        <div class="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-4xl sm:w-full sm:p-6">
          <div>
            <div class="mt-3 sm:mt-5">
              <h3 class="text-lg leading-6 font-medium text-gray-900 text-center">
                Order Details - #{{ selectedOrder.id }}
              </h3>
              <div class="mt-4">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 class="text-md font-medium text-gray-900 mb-2">Customer Information</h4>
                    <dl class="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2">
                      <div class="sm:col-span-1">
                        <dt class="text-sm font-medium text-gray-500">Name</dt>
                        <dd class="mt-1 text-sm text-gray-900">{{ selectedOrder.customerName }}</dd>
                      </div>
                      <div class="sm:col-span-1">
                        <dt class="text-sm font-medium text-gray-500">Email</dt>
                        <dd class="mt-1 text-sm text-gray-900">{{ selectedOrder.customerEmail }}</dd>
                      </div>
                      <div class="sm:col-span-2">
                        <dt class="text-sm font-medium text-gray-500">Shipping Address</dt>
                        <dd class="mt-1 text-sm text-gray-900">{{ selectedOrder.shippingAddress }}</dd>
                      </div>
                    </dl>
                  </div>
                  
                  <div>
                    <h4 class="text-md font-medium text-gray-900 mb-2">Order Information</h4>
                    <dl class="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2">
                      <div class="sm:col-span-1">
                        <dt class="text-sm font-medium text-gray-500">Order Date</dt>
                        <dd class="mt-1 text-sm text-gray-900">{{ formatDate(selectedOrder.date) }}</dd>
                      </div>
                      <div class="sm:col-span-1">
                        <dt class="text-sm font-medium text-gray-500">Status</dt>
                        <dd class="mt-1 text-sm text-gray-900">
                          <span 
                            :class="{
                              'px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800': selectedOrder.status === 'pending',
                              'px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800': selectedOrder.status === 'processing',
                              'px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-purple-100 text-purple-800': selectedOrder.status === 'shipped',
                              'px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800': selectedOrder.status === 'completed',
                              'px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800': selectedOrder.status === 'cancelled'
                            }"
                          >
                            {{ selectedOrder.status }}
                          </span>
                        </dd>
                      </div>
                      <div class="sm:col-span-2">
                        <dt class="text-sm font-medium text-gray-500">Total Amount</dt>
                        <dd class="mt-1 text-sm font-semibold text-gray-900">{{ formatPrice(selectedOrder.total) }} SAR</dd>
                      </div>
                    </dl>
                  </div>
                </div>

                <div class="mt-6">
                  <h4 class="text-md font-medium text-gray-900 mb-2">Order Items</h4>
                  <div class="border rounded-lg overflow-hidden">
                    <table class="min-w-full divide-y divide-gray-200">
                      <thead class="bg-gray-50">
                        <tr>
                          <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Product
                          </th>
                          <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Price
                          </th>
                          <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Quantity
                          </th>
                          <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Subtotal
                          </th>
                        </tr>
                      </thead>
                      <tbody class="bg-white divide-y divide-gray-200">
                        <tr v-for="item in selectedOrder.items" :key="item.id">
                          <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {{ item.name }}
                          </td>
                          <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {{ formatPrice(item.price) }} SAR
                          </td>
                          <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {{ item.quantity }}
                          </td>
                          <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {{ formatPrice(item.price * item.quantity) }} SAR
                          </td>
                        </tr>
                      </tbody>
                      <tfoot class="bg-gray-50">
                        <tr>
                          <td colspan="3" class="px-6 py-3 text-sm font-medium text-gray-500 text-right">
                            Total:
                          </td>
                          <td class="px-6 py-3 text-sm font-medium text-gray-900">
                            {{ formatPrice(selectedOrder.total) }} SAR
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="mt-5 sm:mt-6">
            <button
              type="button"
              @click="showOrderModal = false"
              class="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 sm:mt-0 sm:col-start-1 sm:text-sm"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'AdminOrders',
  data() {
    return {
      orders: [
        {
          id: 1001,
          customerName: 'John Doe',
          customerEmail: 'john@example.com',
          total: 1249.99,
          status: 'completed',
          date: new Date('2023-08-15'),
          shippingAddress: '123 Main St, Riyadh, Saudi Arabia',
          items: [
            {
              id: 1,
              name: 'Premium Brake Pads',
              price: 249.99,
              quantity: 2
            },
            {
              id: 2,
              name: 'LED Headlight Assembly',
              price: 599.00,
              quantity: 1
            }
          ]
        },
        {
          id: 1002,
          customerName: 'Jane Smith',
          customerEmail: 'jane@example.com',
          total: 65000,
          status: 'processing',
          date: new Date('2023-08-16'),
          shippingAddress: '456 Oak Ave, Jeddah, Saudi Arabia',
          kycRequired: true,
          items: [
            {
              id: 3,
              name: 'Engine Replacement Kit',
              price: 65000,
              quantity: 1
            }
          ]
        },
        {
          id: 1003,
          customerName: 'Ahmed Ali',
          customerEmail: 'ahmed@example.com',
          total: 378.50,
          status: 'shipped',
          date: new Date('2023-08-14'),
          shippingAddress: '789 Pine Rd, Dammam, Saudi Arabia',
          items: [
            {
              id: 4,
              name: 'Oil Filter Set',
              price: 49.50,
              quantity: 2
            },
            {
              id: 5,
              name: 'Spark Plugs Set',
              price: 129.99,
              quantity: 1
            },
            {
              id: 6,
              name: 'Air Filter',
              price: 79.01,
              quantity: 1
            }
          ]
        }
      ],
      showOrderModal: false,
      selectedOrder: null
    }
  },
  methods: {
    formatPrice(price) {
      return new Intl.NumberFormat('en-SA', {
        style: 'currency',
        currency: 'SAR'
      }).format(price);
    },
    formatDate(date) {
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    },
    viewOrder(order) {
      this.selectedOrder = order;
      this.showOrderModal = true;
    },
    updateOrderStatus(order) {
      // In a real app, this would open a modal to update status
      alert(`Update status for order #${order.id}`);
    }
  }
}
</script>