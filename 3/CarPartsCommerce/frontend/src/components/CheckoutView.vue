<template>
  <div class="bg-white">
    <div class="max-w-2xl mx-auto pt-16 pb-24 px-4 sm:px-6 lg:max-w-7xl lg:pt-32 lg:px-8">
      <h1 class="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">Checkout</h1>

      <form class="mt-12 lg:grid lg:grid-cols-12 lg:gap-x-12">
        <div class="lg:col-span-7">
          <!-- Contact Information -->
          <div class="mb-12">
            <h2 class="text-lg font-medium text-gray-900">Contact Information</h2>

            <div class="mt-4 grid grid-cols-1 gap-y-6 sm:grid-cols-2 sm:gap-x-4">
              <div class="sm:col-span-2">
                <label for="email" class="block text-sm font-medium text-gray-700">Email address</label>
                <div class="mt-1">
                  <input 
                    type="email" 
                    id="email" 
                    v-model="formData.email"
                    class="block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm" 
                  />
                </div>
              </div>

              <div class="sm:col-span-2">
                <label for="phone" class="block text-sm font-medium text-gray-700">Phone</label>
                <div class="mt-1">
                  <input 
                    type="tel" 
                    id="phone" 
                    v-model="formData.phone"
                    class="block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm" 
                  />
                </div>
              </div>
            </div>
          </div>

          <!-- Shipping Address -->
          <div class="mb-12">
            <h2 class="text-lg font-medium text-gray-900">Shipping Address</h2>

            <div class="mt-4 grid grid-cols-1 gap-y-6 sm:grid-cols-2 sm:gap-x-4">
              <div class="sm:col-span-2">
                <label for="first-name" class="block text-sm font-medium text-gray-700">Full Name</label>
                <div class="mt-1">
                  <input 
                    type="text" 
                    id="first-name" 
                    v-model="formData.fullName"
                    class="block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm" 
                  />
                </div>
              </div>

              <div class="sm:col-span-2">
                <label for="address" class="block text-sm font-medium text-gray-700">Address</label>
                <div class="mt-1">
                  <input 
                    type="text" 
                    id="address" 
                    v-model="formData.address"
                    class="block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm" 
                  />
                </div>
              </div>

              <div>
                <label for="city" class="block text-sm font-medium text-gray-700">City</label>
                <div class="mt-1">
                  <input 
                    type="text" 
                    id="city" 
                    v-model="formData.city"
                    class="block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm" 
                  />
                </div>
              </div>

              <div>
                <label for="postal-code" class="block text-sm font-medium text-gray-700">ZIP / Postal Code</label>
                <div class="mt-1">
                  <input 
                    type="text" 
                    id="postal-code" 
                    v-model="formData.postalCode"
                    class="block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm" 
                  />
                </div>
              </div>
            </div>
          </div>

          <!-- Payment Information -->
          <div>
            <h2 class="text-lg font-medium text-gray-900">Payment</h2>

            <div class="mt-4 grid grid-cols-1 gap-y-6 sm:grid-cols-2 sm:gap-x-4">
              <div class="sm:col-span-2">
                <label for="card-number" class="block text-sm font-medium text-gray-700">Card Number</label>
                <div class="mt-1">
                  <input 
                    type="text" 
                    id="card-number" 
                    v-model="formData.cardNumber"
                    placeholder="0000 0000 0000 0000"
                    class="block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm" 
                  />
                </div>
              </div>

              <div>
                <label for="expiry-date" class="block text-sm font-medium text-gray-700">Expiry Date</label>
                <div class="mt-1">
                  <input 
                    type="text" 
                    id="expiry-date" 
                    v-model="formData.expiryDate"
                    placeholder="MM/YY"
                    class="block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm" 
                  />
                </div>
              </div>

              <div>
                <label for="cvc" class="block text-sm font-medium text-gray-700">CVC</label>
                <div class="mt-1">
                  <input 
                    type="text" 
                    id="cvc" 
                    v-model="formData.cvc"
                    placeholder="123"
                    class="block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm" 
                  />
                </div>
              </div>

              <div class="sm:col-span-2">
                <label for="card-name" class="block text-sm font-medium text-gray-700">Name on Card</label>
                <div class="mt-1">
                  <input 
                    type="text" 
                    id="card-name" 
                    v-model="formData.cardName"
                    class="block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm" 
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Order summary -->
        <section aria-labelledby="summary-heading" class="mt-16 lg:mt-0 lg:col-span-5">
          <h2 id="summary-heading" class="text-lg font-medium text-gray-900">Order summary</h2>

          <ul role="list" class="border-t border-b border-gray-200 divide-y divide-gray-200 mt-6">
            <li v-for="item in cart" :key="item.id" class="flex py-4">
              <div class="ml-4 flex-1 flex flex-col">
                <div>
                  <div class="flex justify-between text-base font-medium text-gray-900">
                    <h3>{{ item.title }}</h3>
                    <p class="ml-4">{{ formatPrice(item.price * item.quantity) }} SAR</p>
                  </div>
                  <p class="mt-1 text-sm text-gray-500">{{ item.category }}</p>
                </div>
                <div class="flex-1 flex items-end justify-between text-sm">
                  <p class="text-gray-500">Qty: {{ item.quantity }}</p>
                </div>
              </div>
            </li>
          </ul>

          <dl class="space-y-4 mt-6">
            <div class="flex items-center justify-between">
              <dt class="text-sm text-gray-600">Subtotal</dt>
              <dd class="text-sm font-medium text-gray-900">{{ formatPrice(cartSubtotal) }} SAR</dd>
            </div>
            <div class="flex items-center justify-between border-t border-gray-200 pt-4">
              <dt class="text-sm text-gray-600">Shipping estimate</dt>
              <dd class="text-sm font-medium text-gray-900">TBD</dd>
            </div>
            <div class="flex items-center justify-between border-t border-gray-200 pt-4">
              <dt class="text-sm text-gray-600">Tax estimate</dt>
              <dd class="text-sm font-medium text-gray-900">{{ formatPrice(cartTax) }} SAR</dd>
            </div>
            <div class="flex items-center justify-between border-t border-b border-gray-200 pt-4">
              <dt class="text-base font-medium text-gray-900">Order total</dt>
              <dd class="text-base font-medium text-gray-900">{{ formatPrice(cartTotal) }} SAR</dd>
            </div>
          </dl>

          <div class="mt-10">
            <button
              @click="placeOrder"
              class="w-full bg-primary-600 border border-transparent rounded-md shadow-sm py-3 px-4 text-base font-medium text-white hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
            >
              Place Order
            </button>
          </div>

          <div class="mt-6 flex justify-center text-sm text-center text-gray-500">
            <p>
              or
              <router-link to="/cart" class="text-primary-600 font-medium hover:text-primary-500">
                Return to Cart
                <span aria-hidden="true"> &rarr;</span>
              </router-link>
            </p>
          </div>
        </section>
      </form>
    </div>
  </div>
</template>

<script>
import { mapState } from 'vuex'

export default {
  name: 'CheckoutView',
  data() {
    return {
      formData: {
        email: '',
        phone: '',
        fullName: '',
        address: '',
        city: '',
        postalCode: '',
        cardNumber: '',
        expiryDate: '',
        cvc: '',
        cardName: ''
      }
    }
  },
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
    formatPrice(price) {
      return new Intl.NumberFormat('en-SA', {
        style: 'currency',
        currency: 'SAR'
      }).format(price);
    },
    async placeOrder() {
      // Check if order total exceeds the KYC threshold (50,000 SAR)
      if (this.cartTotal >= 50000) {
        // In a real app, we would create the order and redirect to KYC verification
        alert(`Order total is ${this.formatPrice(this.cartTotal)} SAR, which exceeds the 50,000 SAR threshold. KYC verification will be required.`);
        // Redirect to KYC process - in a real app, this would create an order first
        // this.$router.push(`/kyc/${orderId}`);
      } else {
        // Process the order normally
        alert('Order placed successfully!');
        // In a real app, we would send the order data to the backend
        // and then clear the cart
        // this.$store.commit('CLEAR_CART');
        // this.$router.push('/orders');
      }
    }
  }
}
</script>