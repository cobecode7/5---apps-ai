<!-- src/views/OrdersView.vue -->
<template>
  <div class="orders-page">
    <div class="container mx-auto py-8">
      <h1 class="text-3xl font-bold mb-8">{{ $t('orders.title') }}</h1>
      
      <div v-if="loading" class="flex justify-center items-center py-10">
        <p class="text-xl">{{ $t('orders.loading') }}</p>
      </div>
      
      <div v-else-if="orders.length === 0" class="text-center py-10">
        <div class="mb-6">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-24 w-24 mx-auto text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
          </svg>
        </div>
        <h2 class="text-2xl font-semibold text-gray-500 mb-4">{{ $t('orders.no_orders') }}</h2>
        <router-link 
          to="/products" 
          class="bg-yellow-500 hover:bg-yellow-600 text-white font-medium py-2 px-6 rounded-lg"
        >
          {{ $t('orders.start_shopping') }}
        </router-link>
      </div>
      
      <div v-else class="bg-white rounded-lg shadow overflow-hidden">
        <ul class="divide-y divide-gray-200">
          <li 
            v-for="order in orders" 
            :key="order.id"
            class="py-6 px-4 sm:px-6 hover:bg-gray-50 cursor-pointer"
            @click="viewOrderDetails(order)"
          >
            <div class="flex items-center justify-between">
              <div>
                <p class="text-lg font-medium">
                  {{ $t('orders.order_number') }} 
                  <span class="font-mono">#{{ order.order_number }}</span>
                </p>
                <p class="text-sm text-gray-500">
                  {{ formatDate(order.created_at) }}
                </p>
              </div>
              
              <div class="text-right">
                <p class="text-lg font-semibold text-yellow-600">
                  {{ order.total.toFixed(2) }} SAR
                </p>
                <span 
                  :class="[
                    'inline-flex items-center px-3 py-1 rounded-full text-sm font-medium',
                    getOrderStatusClass(order.status)
                  ]"
                >
                  {{ getOrderStatusText(order.status) }}
                </span>
              </div>
            </div>
            
            <div class="mt-4 flex items-center justify-between">
              <div class="flex items-center text-sm text-gray-500">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                </svg>
                {{ order.order_items?.length || 0 }} {{ $t('orders.items') }}
              </div>
              
              <button class="text-yellow-600 hover:text-yellow-800 font-medium">
                {{ $t('orders.view_details') }} →
              </button>
            </div>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'

export default {
  name: 'OrdersView',
  setup() {
    const store = useStore()
    const router = useRouter()
    
    // State
    const orders = ref([])
    const loading = ref(true)
    
    // Methods
    const fetchOrders = async () => {
      try {
        loading.value = true
        // In a real app, this would fetch from the backend API
        // For demo, we'll use mock data
        orders.value = [
          {
            id: 1,
            order_number: 'ORD-1-1697894521',
            created_at: '2023-10-21T14:30:00Z',
            total: 1250.00,
            status: 'delivered',
            order_items: [
              { product: { name_en: 'Gold Ring', name_ar: 'خاتم ذهبي' }, quantity: 1, price: 1250.00 }
            ]
          },
          {
            id: 2,
            order_number: 'ORD-1-1697980950',
            created_at: '2023-10-22T10:15:00Z',
            total: 3400.00,
            status: 'shipped',
            order_items: [
              { product: { name_en: 'Gold Bracelets', name_ar: 'أساور ذهبية' }, quantity: 1, price: 3400.00 }
            ]
          },
          {
            id: 3,
            order_number: 'ORD-1-1698067380',
            created_at: '2023-10-23T16:45:00Z',
            total: 8750.00,
            status: 'confirmed',
            order_items: [
              { product: { name_en: 'Gold Necklace', name_ar: 'قلادة ذهبية' }, quantity: 1, price: 8750.00 }
            ]
          },
          {
            id: 4,
            order_number: 'ORD-1-1698153810',
            created_at: '2023-10-24T09:20:00Z',
            total: 25000.00,
            status: 'pending_verification',
            order_items: [
              { product: { name_en: 'Diamond Bracelet', name_ar: 'سوار ماسي' }, quantity: 1, price: 15000.00 },
              { product: { name_en: 'Gold Earrings', name_ar: 'أقراط ذهبية' }, quantity: 1, price: 10000.00 }
            ]
          }
        ]
      } catch (error) {
        console.error('Error fetching orders:', error)
      } finally {
        loading.value = false
      }
    }
    
    const getOrderStatusText = (status) => {
      const statusMap = {
        pending: 'Pending',
        confirmed: 'Confirmed',
        shipped: 'Shipped',
        delivered: 'Delivered',
        cancelled: 'Cancelled',
        pending_verification: 'Pending Verification'
      }
      
      const statusMapAr = {
        pending: 'معلق',
        confirmed: 'تم التأكيد',
        shipped: 'تم الشحن',
        delivered: 'تم التوصيل',
        cancelled: 'ملغى',
        pending_verification: 'في انتظار التحقق'
      }
      
      // In a real app, we would use i18n to get the correct translation
      return statusMap[status] || status
    }
    
    const getOrderStatusClass = (status) => {
      const statusClasses = {
        pending: 'bg-yellow-100 text-yellow-800',
        confirmed: 'bg-blue-100 text-blue-800',
        shipped: 'bg-indigo-100 text-indigo-800',
        delivered: 'bg-green-100 text-green-800',
        cancelled: 'bg-red-100 text-red-800',
        pending_verification: 'bg-yellow-100 text-yellow-800'
      }
      
      return statusClasses[status] || 'bg-gray-100 text-gray-800'
    }
    
    const formatDate = (dateString) => {
      const options = { year: 'numeric', month: 'short', day: 'numeric' }
      return new Date(dateString).toLocaleDateString(undefined, options)
    }
    
    const viewOrderDetails = (order) => {
      // In a real app, navigate to order details page
      router.push(`/orders/${order.id}`)
    }
    
    onMounted(() => {
      fetchOrders()
    })
    
    return {
      orders,
      loading,
      getOrderStatusText,
      getOrderStatusClass,
      formatDate,
      viewOrderDetails
    }
  }
}
</script>