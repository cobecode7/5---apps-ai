<template>
  <div class="max-w-2xl mx-auto px-4 sm:px-6 lg:max-w-7xl lg:px-8 pt-8 pb-16">
    <h1 class="text-3xl font-bold tracking-tight text-gray-900">Shopping Cart</h1>

    <!-- Empty cart state -->
    <div v-if="cartItems.length === 0 && !loading" class="mt-12 text-center">
      <svg class="mx-auto h-16 w-16 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
      </svg>
      <h3 class="mt-2 text-sm font-medium text-gray-900">Your cart is empty</h3>
      <p class="mt-1 text-sm text-gray-500">Start shopping to add items to your cart.</p>
      <div class="mt-6">
        <router-link to="/products" class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
          Continue Shopping
        </router-link>
      </div>
    </div>

    <!-- Loading state -->
    <div v-else-if="loading" class="flex justify-center items-center h-64">
      <div class="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
    </div>

    <!-- Cart items -->
    <div v-else class="mt-12 lg:grid lg:grid-cols-12 lg:gap-x-12 lg:items-start">
      <div class="lg:col-span-7">
        <form class="mt-0">
          <ul class="-my-6 divide-y divide-gray-200">
            <li v-for="item in cartItems" :key="item.id" class="flex py-6">
              <div class="flex-shrink-0 w-24 h-24 rounded-md overflow-hidden">
                <img :src="item.inventory_item.product.image || 'https://placehold.co/100x100'" :alt="item.inventory_item.product.name" class="w-full h-full object-center object-cover">
              </div>

              <div class="ml-4 flex-1 flex flex-col">
                <div>
                  <div class="flex justify-between text-base font-medium text-gray-900">
                    <h3>
                      {{ item.inventory_item.product.name }}
                    </h3>
                    <p class="ml-4">{{ formatPrice(item.total_price) }}</p>
                  </div>
                  <p class="mt-1 text-sm text-gray-500">{{ item.inventory_item.product.description }}</p>
                </div>
                <div class="flex-1 flex items-end justify-between text-sm">
                  <p class="text-gray-500">Qty {{ item.quantity }}</p>

                  <button type="button" @click="removeFromCart(item.id)" class="font-medium text-indigo-600 hover:text-indigo-500">
                    Remove
                  </button>
                </div>
              </div>
            </li>
          </ul>
        </form>
      </div>

      <!-- Order summary -->
      <div class="mt-10 lg:mt-0 lg:col-span-5">
        <div class="bg-gray-50 rounded-lg px-4 py-6 sm:p-6 lg:p-8">
          <h2 class="text-lg font-medium text-gray-900 mb-4">Order summary</h2>

          <div class="flow-root">
            <dl class="-my-3 divide-y divide-gray-200 text-sm">
              <div class="flex justify-between py-3">
                <dt class="text-gray-600">Subtotal</dt>
                <dd class="font-medium text-gray-900">{{ formatPrice(cartSummary.subtotal || 0) }}</dd>
              </div>
              
              <div class="flex justify-between py-3">
                <dt class="text-gray-600">Shipping</dt>
                <dd class="font-medium text-gray-900">{{ formatPrice(cartSummary.shipping || 0) }}</dd>
              </div>
              
              <div class="flex justify-between py-3">
                <dt class="text-gray-600">Tax</dt>
                <dd class="font-medium text-gray-900">{{ formatPrice(cartSummary.tax || 0) }}</dd>
              </div>
              
              <div class="flex justify-between py-3 border-t border-gray-400 font-semibold">
                <dt class="text-base">Total</dt>
                <dd class="text-base">{{ formatPrice(cartSummary.total || 0) }}</dd>
              </div>
            </dl>

            <div class="mt-6">
              <router-link 
                to="/checkout" 
                class="flex justify-center items-center px-6 py-3 border border-transparent rounded-md shadow-sm text-base font-medium text-white bg-indigo-600 hover:bg-indigo-700"
              >
                Checkout
              </router-link>
            </div>

            <div class="mt-6 flex justify-center text-sm text-center text-gray-500">
              <p>
                or
                <router-link to="/products" class="text-indigo-600 font-medium hover:text-indigo-500">
                  Continue Shopping
                  <span aria-hidden="true"> &rarr;</span>
                </router-link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue'
import { cartAPI } from '../services/api'

export default {
  name: 'CartView',
  setup() {
    const cartItems = ref([])
    const cartSummary = ref({})
    const loading = ref(true)
    
    const fetchCart = async () => {
      try {
        const response = await cartAPI.getCart()
        cartItems.value = response.data.items || []
      } catch (err) {
        console.error('Error fetching cart:', err)
        // Handle error appropriately
      } finally {
        loading.value = false
      }
    }
    
    const fetchCartSummary = async () => {
      try {
        const response = await cartAPI.getCartSummary()
        cartSummary.value = response.data
      } catch (err) {
        console.error('Error fetching cart summary:', err)
      }
    }
    
    const removeFromCart = async (itemId) => {
      try {
        await cartAPI.removeFromCart(itemId)
        // Refresh cart after removal
        await fetchCart()
        await fetchCartSummary()
      } catch (err) {
        console.error('Error removing item from cart:', err)
      }
    }
    
    const formatPrice = (price) => {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'SAR',
      }).format(price)
    }
    
    onMounted(async () => {
      await fetchCart()
      await fetchCartSummary()
    })
    
    return {
      cartItems,
      cartSummary,
      loading,
      removeFromCart,
      formatPrice
    }
  }
}
</script>