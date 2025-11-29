<template>
  <div class="bg-white">
    <div class="max-w-2xl mx-auto px-4 sm:px-6 lg:max-w-7xl lg:px-8 pt-8 pb-16">
      <h1 class="text-3xl font-bold tracking-tight text-gray-900">Checkout</h1>

      <form class="mt-12 lg:grid lg:grid-cols-12 lg:gap-x-12 lg:items-start">
        <section aria-labelledby="order-heading" class="lg:col-span-7">
          <div class="bg-white shadow-sm sm:rounded-md sm:overflow-hidden">
            <div class="px-4 py-6 sm:px-6">
              <h2 id="order-heading" class="text-lg font-medium text-gray-900">Order Information</h2>

              <div class="mt-6">
                <h3 class="text-sm font-medium text-gray-900">Shipping address</h3>
                <div class="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-6">
                  <div class="sm:col-span-2">
                    <label for="address" class="block text-sm font-medium text-gray-700">Address</label>
                    <input 
                      type="text" 
                      name="address" 
                      id="address" 
                      v-model="shippingAddress" 
                      class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    >
                  </div>

                  <div class="sm:col-span-2">
                    <label for="address2" class="block text-sm font-medium text-gray-700">Address 2 (optional)</label>
                    <input 
                      type="text" 
                      name="address2" 
                      id="address2" 
                      v-model="shippingAddress2" 
                      class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    >
                  </div>

                  <div>
                    <label for="city" class="block text-sm font-medium text-gray-700">City</label>
                    <input 
                      type="text" 
                      name="city" 
                      id="city" 
                      v-model="city" 
                      class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    >
                  </div>

                  <div>
                    <label for="postal-code" class="block text-sm font-medium text-gray-700">Postal code</label>
                    <input 
                      type="text" 
                      name="postal-code" 
                      id="postal-code" 
                      v-model="postalCode" 
                      class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    >
                  </div>
                </div>
              </div>

              <div class="mt-6">
                <h3 class="text-sm font-medium text-gray-900">Billing address</h3>
                <div class="mt-2">
                  <div class="flex items-start">
                    <div class="flex items-center h-5">
                      <input 
                        id="use-as-billing" 
                        name="use-as-billing" 
                        type="checkbox" 
                        v-model="useAsBilling" 
                        class="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300 rounded"
                      >
                    </div>
                    <div class="ml-3 text-sm">
                      <label for="use-as-billing" class="font-medium text-gray-700">Same as shipping address</label>
                    </div>
                  </div>
                </div>

                <div v-if="!useAsBilling" class="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-6">
                  <div class="sm:col-span-2">
                    <label for="billing-address" class="block text-sm font-medium text-gray-700">Address</label>
                    <input 
                      type="text" 
                      name="billing-address" 
                      id="billing-address" 
                      v-model="billingAddress" 
                      class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    >
                  </div>

                  <div class="sm:col-span-2">
                    <label for="billing-address2" class="block text-sm font-medium text-gray-700">Address 2 (optional)</label>
                    <input 
                      type="text" 
                      name="billing-address2" 
                      id="billing-address2" 
                      v-model="billingAddress2" 
                      class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    >
                  </div>

                  <div>
                    <label for="billing-city" class="block text-sm font-medium text-gray-700">City</label>
                    <input 
                      type="text" 
                      name="billing-city" 
                      id="billing-city" 
                      v-model="billingCity" 
                      class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    >
                  </div>

                  <div>
                    <label for="billing-postal-code" class="block text-sm font-medium text-gray-700">Postal code</label>
                    <input 
                      type="text" 
                      name="billing-postal-code" 
                      id="billing-postal-code" 
                      v-model="billingPostalCode" 
                      class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    >
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- Order summary -->
        <section aria-labelledby="summary-heading" class="mt-10 lg:mt-0 lg:col-span-5">
          <div class="bg-gray-50 rounded-lg px-4 py-6 sm:p-6 lg:p-8">
            <h2 id="summary-heading" class="text-lg font-medium text-gray-900 mb-4">Order summary</h2>

            <div class="flow-root">
              <ul class="-my-6 divide-y divide-gray-200">
                <li v-for="item in cartItems" :key="item.id" class="flex py-6">
                  <div class="flex-shrink-0 w-24 h-24 rounded-md overflow-hidden">
                    <img :src="item.inventory_item.product.image || 'https://placehold.co/100x100'" :alt="item.inventory_item.product.name" class="w-full h-full object-center object-cover">
                  </div>

                  <div class="ml-4 flex-1 flex flex-col">
                    <div>
                      <div class="flex justify-between text-base font-medium text-gray-900">
                        <h3>{{ item.inventory_item.product.name }}</h3>
                        <p class="ml-4">{{ formatPrice(item.total_price) }}</p>
                      </div>
                      <p class="mt-1 text-sm text-gray-500">Qty {{ item.quantity }}</p>
                    </div>
                    <div class="flex-1 flex items-end justify-between text-sm">
                      <p class="text-gray-500">Karat: {{ item.inventory_item.product.purity_karat }}K</p>
                    </div>
                  </div>
                </li>
              </ul>

              <div class="mt-6 space-y-3">
                <div class="flex justify-between text-base font-medium text-gray-900">
                  <p>Subtotal</p>
                  <p>{{ formatPrice(cartSummary.subtotal || 0) }}</p>
                </div>
                <div class="flex justify-between text-base font-medium text-gray-900">
                  <p>Shipping</p>
                  <p>{{ formatPrice(cartSummary.shipping || 0) }}</p>
                </div>
                <div class="flex justify-between text-base font-medium text-gray-900">
                  <p>Tax</p>
                  <p>{{ formatPrice(cartSummary.tax || 0) }}</p>
                </div>
                <div class="flex justify-between text-lg font-bold text-gray-900 border-t border-gray-300 pt-3">
                  <p>Total</p>
                  <p>{{ formatPrice(cartSummary.total || 0) }}</p>
                </div>
              </div>

              <div class="mt-6" v-if="requiresKYC">
                <div class="bg-yellow-50 border-l-4 border-yellow-400 p-4">
                  <div class="flex">
                    <div class="flex-shrink-0">
                      <svg class="h-5 w-5 text-yellow-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                        <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />
                      </svg>
                    </div>
                    <div class="ml-3">
                      <p class="text-sm text-yellow-700">
                        This order requires KYC verification as it exceeds 50,000 SAR. Please complete KYC verification before placing the order.
                      </p>
                    </div>
                  </div>
                </div>
                <router-link 
                  to="/kyc-verification" 
                  class="mt-4 w-full flex justify-center items-center px-6 py-3 border border-transparent rounded-md shadow-sm text-base font-medium text-white bg-yellow-600 hover:bg-yellow-700"
                >
                  Complete KYC Verification
                </router-link>
              </div>

              <div class="mt-6" v-else>
                <button 
                  @click="placeOrder"
                  :disabled="loading || requiresKYC"
                  class="w-full flex justify-center items-center px-6 py-3 border border-transparent rounded-md shadow-sm text-base font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-75"
                >
                  <div v-if="loading" class="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white mr-2"></div>
                  Place Order
                </button>
              </div>
            </div>
          </div>
        </section>
      </form>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { cartAPI, paymentAPI, kycAPI } from '../services/api'

export default {
  name: 'CheckoutView',
  setup() {
    const router = useRouter()
    
    // Shipping address
    const shippingAddress = ref('')
    const shippingAddress2 = ref('')
    const city = ref('')
    const postalCode = ref('')
    
    // Billing address
    const billingAddress = ref('')
    const billingAddress2 = ref('')
    const billingCity = ref('')
    const billingPostalCode = ref('')
    const useAsBilling = ref(true) // Default to same as shipping
    
    // Cart data
    const cartItems = ref([])
    const cartSummary = ref({})
    
    // Loading state
    const loading = ref(false)
    
    // KYC verification status
    const kycVerified = ref(false)
    
    const fetchCart = async () => {
      try {
        const response = await cartAPI.getCart()
        cartItems.value = response.data.items || []
      } catch (err) {
        console.error('Error fetching cart:', err)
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
    
    const fetchKYCStatus = async () => {
      try {
        const response = await kycAPI.getUserKYCStatus()
        kycVerified.value = response.data.kyc_verified
      } catch (err) {
        console.error('Error fetching KYC status:', err)
      }
    }
    
    // Check if order requires KYC verification
    const requiresKYC = computed(() => {
      return cartSummary.value.total > 50000 && !kycVerified.value
    })
    
    const formatPrice = (price) => {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'SAR',
      }).format(price)
    }
    
    const placeOrder = async () => {
      if (requiresKYC.value) {
        alert('KYC verification is required for this order')
        return
      }
      
      loading.value = true
      try {
        // Prepare order data
        const orderData = {
          billing_address: useAsBilling.value ? shippingAddress.value : billingAddress.value,
          shipping_address: shippingAddress.value,
          notes: 'Order placed through web interface',
          tax_amount: cartSummary.value.tax || 0,
          shipping_cost: cartSummary.value.shipping || 0
        }
        
        // Place the order
        const response = await cartAPI.checkout(orderData)
        
        // If order was placed successfully, redirect to payment
        router.push(`/order/${response.data.id}`)
      } catch (err) {
        console.error('Error placing order:', err)
        alert('Failed to place order. Please try again.')
      } finally {
        loading.value = false
      }
    }
    
    onMounted(async () => {
      await fetchCart()
      await fetchCartSummary()
      await fetchKYCStatus()
    })
    
    return {
      // Shipping address
      shippingAddress,
      shippingAddress2,
      city,
      postalCode,
      
      // Billing address
      billingAddress,
      billingAddress2,
      billingCity,
      billingPostalCode,
      useAsBilling,
      
      // Cart data
      cartItems,
      cartSummary,
      
      // Loading state
      loading,
      
      // KYC status
      kycVerified,
      requiresKYC,
      
      // Methods
      placeOrder,
      formatPrice
    }
  }
}
</script>