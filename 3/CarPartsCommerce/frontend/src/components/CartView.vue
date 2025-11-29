<template>
  <div class="max-w-2xl mx-auto pt-16 pb-24 px-4 sm:px-6 lg:max-w-7xl lg:pt-32 lg:px-8">
    <h1 class="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">Shopping Cart</h1>

    <form class="mt-12 lg:grid lg:grid-cols-12 lg:gap-x-12 lg:items-start">
      <section aria-labelledby="cart-heading" class="lg:col-span-7">
        <h2 id="cart-heading" class="sr-only">Items in your shopping cart</h2>
        <ul role="list" class="border-t border-b border-gray-200 divide-y divide-gray-200">
          <li v-for="item in cart" :key="item.id" class="flex py-6 sm:py-10">
            <div class="flex-shrink-0">
              <img :src="item.image || 'https://placehold.co/200x200'" :alt="item.title" class="w-24 h-24 rounded-md object-center object-cover sm:w-48 sm:h-48" />
            </div>

            <div class="ml-4 flex-1 flex flex-col sm:ml-6">
              <div>
                <div class="flex justify-between">
                  <h4 class="text-sm">
                    <router-link :to="`/product/${item.id}`" class="font-medium text-gray-700 hover:text-primary-800">
                      {{ item.title }}
                    </router-link>
                  </h4>
                  <p class="ml-4 text-sm font-medium text-gray-900">{{ formatPrice(item.price) }} SAR</p>
                </div>
                <p class="mt-1 text-sm text-gray-500">{{ item.category }}</p>
              </div>

              <div class="mt-4 flex-1 flex items-end justify-between">
                <div class="flex flex-col">
                  <p class="text-sm text-gray-700">Quantity:</p>
                  <div class="mt-1 flex items-center">
                    <button 
                      type="button" 
                      class="flex items-center justify-center w-8 h-8 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 focus:outline-none"
                      @click="updateQuantity(item.id, item.quantity - 1)"
                    >
                      <span class="text-lg">−</span>
                    </button>
                    
                    <input 
                      type="text" 
                      class="mx-2 w-12 text-center border-0 focus:outline-none"
                      :value="item.quantity"
                    />
                    
                    <button 
                      type="button" 
                      class="flex items-center justify-center w-8 h-8 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 focus:outline-none"
                      @click="updateQuantity(item.id, item.quantity + 1)"
                    >
                      <span class="text-lg">+</span>
                    </button>
                  </div>
                </div>

                <div class="ml-4">
                  <button 
                    type="button" 
                    @click="removeFromCart(item.id)"
                    class="text-sm font-medium text-red-600 hover:text-red-500"
                  >
                    <span>Remove</span>
                  </button>
                </div>
              </div>
            </div>
          </li>
        </ul>
      </section>

      <!-- Order summary -->
      <section aria-labelledby="summary-heading" class="mt-16 bg-gray-50 rounded-lg px-4 py-6 sm:p-6 lg:p-8 lg:mt-0 lg:col-span-5">
        <h2 id="summary-heading" class="text-lg font-medium text-gray-900">Order summary</h2>

        <dl class="mt-6 space-y-4">
          <div class="flex items-center justify-between">
            <dt class="text-sm text-gray-600">Subtotal</dt>
            <dd class="text-sm font-medium text-gray-900">{{ formatPrice(cartSubtotal) }} SAR</dd>
          </div>
          <div class="flex items-center justify-between border-t border-gray-200 pt-4">
            <dt class="flex items-center text-sm text-gray-600">
              <span>Shipping estimate</span>
            </dt>
            <dd class="text-sm font-medium text-gray-900">TBD</dd>
          </div>
          <div class="flex items-center justify-between border-t border-gray-200 pt-4">
            <dt class="flex text-sm text-gray-600">
              <span>Tax estimate</span>
            </dt>
            <dd class="text-sm font-medium text-gray-900">{{ formatPrice(cartTax) }} SAR</dd>
          </div>
          <div class="flex items-center justify-between border-t border-gray-200 pt-4">
            <dt class="text-base font-medium text-gray-900">Order total</dt>
            <dd class="text-base font-medium text-gray-900">{{ formatPrice(cartTotal) }} SAR</dd>
          </div>
        </dl>

        <div class="mt-6">
          <router-link 
            to="/checkout" 
            class="w-full bg-primary-600 border border-transparent rounded-md shadow-sm py-3 px-4 text-base font-medium text-white hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
            :disabled="cart.length === 0"
          >
            Checkout
          </router-link>
        </div>

        <div class="mt-6 flex justify-center text-sm text-center text-gray-500">
          <p>
            or
            <router-link to="/products" class="text-primary-600 font-medium hover:text-primary-500">
              Continue Shopping
              <span aria-hidden="true"> &rarr;</span>
            </router-link>
          </p>
        </div>
      </section>
    </form>
  </div>
</template>

<script>
import { mapState, mapActions } from 'vuex'

export default {
  name: 'CartView',
  computed: {
    ...mapState(['cart']),
    cartSubtotal() {
      return this.cart.reduce((total, item) => {
        return total + (item.price * item.quantity)
      }, 0)
    },
    cartTax() {
      // Assuming 15% VAT as mentioned in the backend
      return this.cartSubtotal * 0.15
    },
    cartTotal() {
      return this.cartSubtotal + this.cartTax
    }
  },
  methods: {
    ...mapActions(['removeFromCart', 'updateCartQuantity']),
    formatPrice(price) {
      return new Intl.NumberFormat('en-SA', {
        style: 'currency',
        currency: 'SAR'
      }).format(price);
    },
    updateQuantity(productId, newQuantity) {
      if (newQuantity <= 0) {
        this.removeFromCart(productId)
      } else {
        this.updateCartQuantity({ productId, quantity: newQuantity })
      }
    }
  }
}
</script>