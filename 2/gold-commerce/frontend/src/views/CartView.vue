<!-- src/views/CartView.vue -->
<template>
  <div class="cart-page">
    <div class="container mx-auto py-8">
      <h1 class="text-3xl font-bold mb-8">{{ $t('cart.title') }}</h1>
      
      <div v-if="cartItems.length === 0" class="text-center py-12">
        <div class="mb-6">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-24 w-24 mx-auto text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
        </div>
        <h2 class="text-2xl font-semibold text-gray-500 mb-4">{{ $t('cart.empty') }}</h2>
        <router-link 
          to="/products" 
          class="bg-yellow-500 hover:bg-yellow-600 text-white font-medium py-2 px-6 rounded-lg"
        >
          {{ $t('cart.continue_shopping') }}
        </router-link>
      </div>
      
      <div v-else class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- Cart Items -->
        <div class="lg:col-span-2">
          <div class="bg-white rounded-lg shadow overflow-hidden">
            <ul class="divide-y divide-gray-200">
              <li 
                v-for="item in cartItems" 
                :key="item.product.id"
                class="py-6 px-4 sm:px-6"
              >
                <div class="flex items-center">
                  <div class="flex-shrink-0 w-24 h-24 bg-gray-200 rounded-md overflow-hidden">
                    <img 
                      :src="item.product.image_url || '/placeholder-product.jpg'" 
                      :alt="locale === 'ar' ? item.product.name_ar : item.product.name_en"
                      class="w-full h-full object-cover"
                    >
                  </div>
                  
                  <div class="ml-4 flex-1 flex flex-col">
                    <div>
                      <div class="flex justify-between">
                        <h3 class="text-lg font-medium">
                          {{ locale === 'ar' ? item.product.name_ar : item.product.name_en }}
                        </h3>
                        <p class="ml-4 text-lg font-semibold text-yellow-600">
                          {{ $t('products.price', { price: item.product.price }) }}
                        </p>
                      </div>
                      
                      <p class="mt-1 text-sm text-gray-500">
                        {{ $t('products.weight', { weight: item.product.weight }) }}, 
                        {{ $t('products.carat', { carat: item.product.carat }) }}k
                      </p>
                    </div>
                    
                    <div class="flex-1 flex items-end justify-between mt-2">
                      <div class="flex items-center">
                        <button
                          @click="decreaseQuantity(item.product.id)"
                          class="w-8 h-8 rounded-l border border-gray-300 bg-gray-100 flex items-center justify-center"
                        >
                          -
                        </button>
                        <input
                          type="number"
                          :value="item.quantity"
                          class="w-12 h-8 text-center border-t border-b border-gray-300"
                          @change="updateQuantity(item.product.id, $event.target.value)"
                        />
                        <button
                          @click="increaseQuantity(item.product.id)"
                          class="w-8 h-8 rounded-r border border-gray-300 bg-gray-100 flex items-center justify-center"
                        >
                          +
                        </button>
                      </div>
                      
                      <div class="flex items-center space-x-4">
                        <p class="text-lg font-semibold">
                          {{ $t('cart.total') }}: {{ (item.product.price * item.quantity).toFixed(2) }} SAR
                        </p>
                        <button
                          @click="removeFromCart(item.product.id)"
                          class="text-red-600 hover:text-red-800"
                        >
                          {{ $t('cart.remove') }}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            </ul>
          </div>
          
          <div class="mt-6 flex justify-end">
            <button
              @click="clearCart"
              class="bg-red-100 hover:bg-red-200 text-red-700 font-medium py-2 px-4 rounded-lg"
            >
              {{ $t('cart.clear') }}
            </button>
          </div>
        </div>
        
        <!-- Order Summary -->
        <div class="lg:col-span-1">
          <div class="bg-white rounded-lg shadow p-6 sticky top-8">
            <h2 class="text-lg font-medium mb-4">{{ $t('cart.title') }}</h2>
            
            <div class="space-y-4">
              <div class="flex justify-between text-base">
                <p>{{ $t('cart.subtotal') }}:</p>
                <p>{{ cartTotal.toFixed(2) }} SAR</p>
              </div>
              
              <div class="flex justify-between text-base">
                <p>{{ $t('cart.shipping') }}:</p>
                <p>{{ shippingCost.toFixed(2) }} SAR</p>
              </div>
              
              <div class="flex justify-between text-lg font-bold pt-4 border-t border-gray-200">
                <p>{{ $t('cart.total') }}:</p>
                <p>{{ (cartTotal + shippingCost).toFixed(2) }} SAR</p>
              </div>
            </div>
            
            <!-- KYC Warning for high-value orders -->
            <div v-if="isKYCRequired" class="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <div class="flex">
                <div class="flex-shrink-0">
                  <svg class="h-5 w-5 text-red-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                    <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />
                  </svg>
                </div>
                <div class="ml-3">
                  <h3 class="text-sm font-medium text-red-800">{{ $t('cart.kyc_required') }}</h3>
                  <p class="mt-1 text-sm text-red-700">
                    {{ $t('checkout.kyc_text') }}
                  </p>
                </div>
              </div>
            </div>
            
            <router-link 
              :to="isKYCRequired ? '/kyc' : '/checkout'"
              class="mt-6 w-full bg-yellow-500 hover:bg-yellow-600 text-white font-medium py-3 px-4 rounded-lg block text-center"
            >
              {{ $t('cart.checkout') }}
            </router-link>
            
            <router-link 
              to="/products" 
              class="mt-3 w-full bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium py-3 px-4 rounded-lg block text-center"
            >
              {{ $t('cart.continue_shopping') }}
            </router-link>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { computed } from 'vue'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'

export default {
  name: 'CartView',
  setup() {
    const store = useStore()
    const router = useRouter()
    
    // Computed properties
    const cartItems = computed(() => store.getters.cartItems)
    const cartTotal = computed(() => store.getters.cartTotal)
    const locale = computed(() => store.getters.currentLocale)
    const isKYCRequired = computed(() => store.getters.isKYCRequired)
    
    // Constants
    const shippingCost = 25 // Fixed shipping cost for demo
    
    // Methods
    const removeFromCart = (productId) => {
      store.dispatch('removeFromCart', productId)
        .then(() => {
          console.log('Product removed from cart')
        })
        .catch(error => {
          console.error('Error removing product from cart:', error)
        })
    }
    
    const clearCart = () => {
      store.dispatch('clearCart')
        .then(() => {
          console.log('Cart cleared')
        })
        .catch(error => {
          console.error('Error clearing cart:', error)
        })
    }
    
    const increaseQuantity = (productId) => {
      const cartItem = cartItems.value.find(item => item.product.id === productId)
      if (cartItem) {
        const newQuantity = cartItem.quantity + 1
        store.dispatch('updateCartItem', { productId, quantity: newQuantity })
          .then(() => {
            console.log('Cart item updated')
          })
          .catch(error => {
            console.error('Error updating cart item:', error)
          })
      }
    }
    
    const decreaseQuantity = (productId) => {
      const cartItem = cartItems.value.find(item => item.product.id === productId)
      if (cartItem && cartItem.quantity > 1) {
        const newQuantity = cartItem.quantity - 1
        store.dispatch('updateCartItem', { productId, quantity: newQuantity })
          .then(() => {
            console.log('Cart item updated')
          })
          .catch(error => {
            console.error('Error updating cart item:', error)
          })
      }
    }
    
    const updateQuantity = (productId, newQuantity) => {
      const quantity = parseInt(newQuantity)
      if (quantity > 0) {
        store.dispatch('updateCartItem', { productId, quantity })
          .then(() => {
            console.log('Cart item updated')
          })
          .catch(error => {
            console.error('Error updating cart item:', error)
          })
      }
    }
    
    return {
      cartItems,
      cartTotal,
      locale,
      isKYCRequired,
      shippingCost,
      removeFromCart,
      clearCart,
      increaseQuantity,
      decreaseQuantity,
      updateQuantity
    }
  }
}
</script>