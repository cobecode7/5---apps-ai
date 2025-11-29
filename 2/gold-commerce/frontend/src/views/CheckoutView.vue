<!-- src/views/CheckoutView.vue -->
<template>
  <div class="checkout-page">
    <div class="container mx-auto py-8">
      <h1 class="text-3xl font-bold mb-8">{{ $t('checkout.title') }}</h1>
      
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <!-- Shipping Address Form -->
        <div class="bg-white p-6 rounded-lg shadow">
          <h2 class="text-xl font-semibold mb-6">{{ $t('checkout.shipping_address') }}</h2>
          
          <form @submit.prevent="submitOrder" class="space-y-4">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">
                  {{ $t('checkout.name') }}
                </label>
                <input
                  v-model="shippingAddress.name"
                  type="text"
                  required
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
                >
              </div>
              
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">
                  {{ $t('checkout.phone') }}
                </label>
                <input
                  v-model="shippingAddress.phone"
                  type="tel"
                  required
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
                >
              </div>
            </div>
            
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">
                  {{ $t('checkout.city') }}
                </label>
                <input
                  v-model="shippingAddress.city"
                  type="text"
                  required
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
                >
              </div>
              
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">
                  {{ $t('checkout.area') }}
                </label>
                <input
                  v-model="shippingAddress.area"
                  type="text"
                  required
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
                >
              </div>
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                {{ $t('checkout.street') }}
              </label>
              <input
                v-model="shippingAddress.street"
                type="text"
                required
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
              >
            </div>
            
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">
                  {{ $t('checkout.building') }}
                </label>
                <input
                  v-model="shippingAddress.building"
                  type="text"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
                >
              </div>
              
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">
                  {{ $t('checkout.floor') }}
                </label>
                <input
                  v-model="shippingAddress.floor"
                  type="text"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
                >
              </div>
              
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">
                  {{ $t('checkout.apartment') }}
                </label>
                <input
                  v-model="shippingAddress.apartment"
                  type="text"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
                >
              </div>
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                {{ $t('checkout.notes') }}
              </label>
              <textarea
                v-model="shippingAddress.notes"
                rows="3"
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
              ></textarea>
            </div>
          </form>
        </div>
        
        <!-- Order Summary and Payment -->
        <div>
          <!-- Order Summary -->
          <div class="bg-white p-6 rounded-lg shadow mb-6">
            <h2 class="text-xl font-semibold mb-4">{{ $t('cart.title') }}</h2>
            
            <div class="space-y-4">
              <div 
                v-for="item in cartItems" 
                :key="item.product.id"
                class="flex justify-between items-center pb-3 border-b border-gray-200"
              >
                <div>
                  <p class="font-medium">
                    {{ locale === 'ar' ? item.product.name_ar : item.product.name_en }}
                  </p>
                  <p class="text-sm text-gray-500">
                    {{ $t('products.weight', { weight: item.product.weight }) }}g, 
                    {{ item.product.carat }}k
                  </p>
                </div>
                <div class="text-right">
                  <p>{{ item.quantity }} × {{ item.product.price.toFixed(2) }} SAR</p>
                  <p class="font-semibold">{{ (item.product.price * item.quantity).toFixed(2) }} SAR</p>
                </div>
              </div>
              
              <div class="pt-4 space-y-2">
                <div class="flex justify-between">
                  <p>{{ $t('cart.subtotal') }}:</p>
                  <p>{{ cartTotal.toFixed(2) }} SAR</p>
                </div>
                <div class="flex justify-between">
                  <p>{{ $t('cart.shipping') }}:</p>
                  <p>{{ shippingCost.toFixed(2) }} SAR</p>
                </div>
                <div class="flex justify-between font-bold text-lg pt-2 border-t border-gray-300">
                  <p>{{ $t('cart.total') }}:</p>
                  <p>{{ (cartTotal + shippingCost).toFixed(2) }} SAR</p>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Payment Method Selection -->
          <div class="bg-white p-6 rounded-lg shadow mb-6">
            <h2 class="text-xl font-semibold mb-4">{{ $t('checkout.payment_method') }}</h2>
            
            <div class="space-y-3">
              <label class="flex items-center p-4 border rounded-lg hover:bg-gray-50 cursor-pointer">
                <input
                  v-model="selectedPaymentMethod"
                  type="radio"
                  value="mada"
                  class="h-4 w-4 text-yellow-600 focus:ring-yellow-500"
                >
                <span class="ml-3">{{ $t('checkout.mada') }}</span>
              </label>
              
              <label class="flex items-center p-4 border rounded-lg hover:bg-gray-50 cursor-pointer">
                <input
                  v-model="selectedPaymentMethod"
                  type="radio"
                  value="sadad"
                  class="h-4 w-4 text-yellow-600 focus:ring-yellow-500"
                >
                <span class="ml-3">{{ $t('checkout.sadad') }}</span>
              </label>
            </div>
          </div>
          
          <!-- KYC Warning -->
          <div v-if="isKYCRequired" class="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
            <div class="flex">
              <div class="flex-shrink-0">
                <svg class="h-5 w-5 text-yellow-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                  <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />
                </svg>
              </div>
              <div class="ml-3">
                <h3 class="text-sm font-medium text-yellow-800">{{ $t('checkout.kyc_verification') }}</h3>
                <p class="mt-1 text-sm text-yellow-700">{{ $t('checkout.kyc_text') }}</p>
              </div>
            </div>
          </div>
          
          <!-- Place Order Button -->
          <button
            @click="submitOrder"
            :disabled="isProcessing"
            :class="[
              'w-full py-3 px-4 rounded-lg font-medium text-white',
              isProcessing 
                ? 'bg-gray-400 cursor-not-allowed' 
                : 'bg-yellow-500 hover:bg-yellow-600'
            ]"
          >
            <span v-if="isProcessing">{{ $t('checkout.processing') }}...</span>
            <span v-else>
              {{ isKYCRequired ? $t('checkout.complete_kyc') : $t('checkout.place_order') }}
            </span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'

export default {
  name: 'CheckoutView',
  setup() {
    const store = useStore()
    const router = useRouter()
    
    // State
    const isProcessing = ref(false)
    
    // Reactive data
    const shippingAddress = ref({
      name: '',
      phone: '',
      city: '',
      area: '',
      street: '',
      building: '',
      floor: '',
      apartment: '',
      notes: ''
    })
    
    const selectedPaymentMethod = ref('mada') // Default payment method
    
    // Computed properties
    const cartItems = computed(() => store.getters.cartItems)
    const cartTotal = computed(() => store.getters.cartTotal)
    const locale = computed(() => store.getters.currentLocale)
    const isKYCRequired = computed(() => store.getters.isKYCRequired)
    
    // Constants
    const shippingCost = 25 // Fixed shipping cost for demo
    
    // Methods
    const submitOrder = async () => {
      if (!shippingAddress.value.name || !shippingAddress.value.phone || 
          !shippingAddress.value.city || !shippingAddress.value.area || 
          !shippingAddress.value.street) {
        alert('Please fill all required shipping fields')
        return
      }
      
      isProcessing.value = true
      
      try {
        // In a real app, this would call the backend API to create an order
        // For demo purposes, we'll just navigate to a success page or KYC if required
        console.log('Creating order with:', {
          shippingAddress: shippingAddress.value,
          paymentMethod: selectedPaymentMethod.value,
          total: cartTotal.value
        })
        
        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 1500))
        
        if (isKYCRequired.value) {
          // If KYC is required, we'll redirect to KYC verification
          router.push('/kyc')
        } else {
          // Otherwise, we'll proceed with payment
          alert('Order submitted successfully! (In a real app, this would connect to the backend)')
          router.push('/orders')
        }
      } catch (error) {
        console.error('Error submitting order:', error)
        alert('Error submitting order. Please try again.')
      } finally {
        isProcessing.value = false
      }
    }
    
    onMounted(() => {
      // Pre-populate with demo data or user's saved info in a real app
    })
    
    return {
      shippingAddress,
      selectedPaymentMethod,
      isProcessing,
      cartItems,
      cartTotal,
      locale,
      isKYCRequired,
      shippingCost,
      submitOrder
    }
  }
}
</script>