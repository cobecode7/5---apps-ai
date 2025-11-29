<template>
  <div class="max-w-2xl mx-auto pt-16 pb-24 px-4 sm:px-6 lg:max-w-7xl lg:pt-32 lg:px-8">
    <h1 class="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">Order History</h1>

    <div class="mt-12">
      <div class="bg-white shadow overflow-hidden sm:rounded-md">
        <ul role="list" class="divide-y divide-gray-200">
          <li v-for="order in orders" :key="order.id">
            <router-link :to="`/order/${order.id}`" class="block hover:bg-gray-50">
              <div class="px-4 py-4 sm:px-6">
                <div class="flex items-center justify-between">
                  <p class="text-sm font-medium text-primary-600 truncate">Order #{{ order.id }}</p>
                  <div class="ml-2 flex-shrink-0 flex">
                    <p :class="[order.statusColor, 'px-2 inline-flex text-xs leading-5 font-semibold rounded-full']">
                      {{ order.status }}
                    </p>
                  </div>
                </div>
                <div class="mt-2 sm:flex sm:justify-between">
                  <div class="sm:flex">
                    <p class="flex items-center text-sm text-gray-500">
                      <svg class="flex-shrink-0 mr-1.5 h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                        <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clip-rule="evenodd" />
                      </svg>
                      {{ order.date }}
                    </p>
                    <p class="mt-2 flex items-center text-sm text-gray-500 sm:mt-0 sm:ml-6">
                      <svg class="flex-shrink-0 mr-1.5 h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M8.433 7.418c.155-.103.346-.196.567-.267v1.698a2.305 2.305 0 01-.567-.267C8.07 8.34 8 8.114 8 8c0-.114.07-.34.433-.582zM11 12.849v-1.698c.22.071.412.164.567.267.364.243.433.468.433.582 0 .114-.07.34-.433.582a2.305 2.305 0 01-.567.267z" />
                        <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-13a1 1 0 10-2 0v.092a4.535 4.535 0 00-1.676.662C6.602 6.234 6 7.009 6 8c0 .99.602 1.765 1.324 2.246A4.535 4.535 0 009 10.908V11a1 1 0 102 0v-.092a4.535 4.535 0 001.676-.662C13.398 9.766 14 8.991 14 8c0-.99-.602-1.765-1.324-2.246A4.535 4.535 0 0011 5.092V5z" clip-rule="evenodd" />
                      </svg>
                      {{ order.itemsCount }} items
                    </p>
                  </div>
                  <div class="mt-2 flex items-center text-sm text-gray-500 sm:mt-0">
                    <p class="ml-4">{{ formatPrice(order.total) }} SAR</p>
                  </div>
                </div>
              </div>
            </router-link>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'OrderHistoryView',
  data() {
    return {
      orders: [
        {
          id: 1001,
          date: '2023-05-15',
          status: 'Delivered',
          statusColor: 'text-green-800 bg-green-100',
          itemsCount: 3,
          total: 1249.99
        },
        {
          id: 1002,
          date: '2023-06-22',
          status: 'Processing',
          statusColor: 'text-blue-800 bg-blue-100',
          itemsCount: 1,
          total: 599.00
        },
        {
          id: 1003,
          date: '2023-07-30',
          status: 'Cancelled',
          statusColor: 'text-red-800 bg-red-100',
          itemsCount: 2,
          total: 378.50
        },
        {
          id: 1004,
          date: '2023-08-10',
          status: 'Shipped',
          statusColor: 'text-yellow-800 bg-yellow-100',
          itemsCount: 5,
          total: 2156.75
        }
      ]
    }
  },
  methods: {
    formatPrice(price) {
      return new Intl.NumberFormat('en-SA', {
        style: 'currency',
        currency: 'SAR'
      }).format(price);
    }
  }
}
</script>