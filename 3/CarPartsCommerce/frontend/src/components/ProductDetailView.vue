<template>
  <div class="bg-white">
    <div class="max-w-2xl mx-auto pt-16 pb-24 px-4 sm:px-6 lg:max-w-7xl lg:pt-32 lg:px-8">
      <div class="lg:grid lg:auto-cols-fr lg:grid-cols-2 lg:gap-x-8 lg:items-start">
        <!-- Image gallery -->
        <div class="flex flex-col-reverse">
          <div class="w-full max-w-2xl mx-auto sm:block lg:max-w-none">
            <div class="aspect-w-1 aspect-h-1 rounded-lg overflow-hidden">
              <img :src="product.image || 'https://placehold.co/600x600'" :alt="product.title" class="w-full h-full object-center object-cover" />
            </div>
          </div>
        </div>

        <!-- Product info -->
        <div class="mt-10 px-4 sm:px-0 sm:mt-16 lg:mt-0">
          <div class="flex justify-between items-start">
            <h1 class="text-3xl font-extrabold tracking-tight text-gray-900">{{ product.title }}</h1>
            <p class="text-3xl font-extrabold text-gray-900">{{ formatPrice(product.price) }} SAR</p>
          </div>

          <div class="mt-3">
            <h2 class="sr-only">Product information</h2>
            <p class="text-2xl text-gray-900">{{ product.title }}</p>
            <p class="text-base text-gray-500">{{ product.category }}</p>
          </div>

          <div class="mt-6">
            <h3 class="sr-only">Description</h3>
            <div class="space-y-6 text-base text-gray-700">
              <p>{{ product.description }}</p>
            </div>
          </div>

          <div class="mt-10">
            <!-- Availability -->
            <div class="flex items-center">
              <div class="flex-shrink-0">
                <div v-if="product.inStock" class="h-5 w-5 rounded-full bg-green-400"></div>
                <div v-else class="h-5 w-5 rounded-full bg-red-400"></div>
              </div>
              <p class="ml-3 text-sm text-gray-500">
                <span v-if="product.inStock">In stock</span>
                <span v-else>Out of stock</span>
              </p>
            </div>
          </div>

          <!-- Product form -->
          <form class="mt-6">
            <div class="mt-10">
              <div class="flex justify-between items-center">
                <h3 class="text-sm text-gray-900">Quantity</h3>
                <span class="text-sm font-medium text-gray-900">In stock: {{ product.stock }}</span>
              </div>

              <div class="mt-4 flex border border-gray-300 rounded-md">
                <button 
                  type="button" 
                  class="flex items-center justify-center w-12 px-4 py-3 bg-gray-100 text-gray-600 hover:bg-gray-200 focus:outline-none"
                  @click="decreaseQuantity"
                >
                  <span class="text-lg">−</span>
                </button>
                
                <input 
                  type="text" 
                  class="flex-1 min-w-0 block w-full px-4 py-3 text-base text-center text-gray-700 placeholder-gray-400 border-0 focus:outline-none"
                  v-model="quantity"
                  readonly
                />
                
                <button 
                  type="button" 
                  class="flex items-center justify-center w-12 px-4 py-3 bg-gray-100 text-gray-600 hover:bg-gray-200 focus:outline-none"
                  @click="increaseQuantity"
                >
                  <span class="text-lg">+</span>
                </button>
              </div>
            </div>

            <button
              type="button"
              @click="addToCart(product)"
              class="mt-10 w-full bg-primary-600 border border-transparent rounded-md py-3 px-8 flex items-center justify-center text-base font-medium text-white hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
              :disabled="!product.inStock"
            >
              Add to cart
            </button>
          </form>

          <!-- Product details -->
          <div class="mt-12 border-t border-gray-200 pt-10">
            <h3 class="text-lg font-medium text-gray-900">Product Details</h3>

            <div class="mt-4 space-y-6">
              <ul role="list" class="pl-4 list-disc space-y-2 text-sm text-gray-600">
                <li>High-quality parts for reliable performance</li>
                <li>Compatible with multiple vehicle models</li>
                <li>Easy to install with standard tools</li>
                <li>Backed by manufacturer warranty</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { mapActions } from 'vuex'

export default {
  name: 'ProductDetailView',
  props: ['id'],
  data() {
    return {
      quantity: 1,
      product: {
        id: 1,
        title: 'Premium Brake Pads',
        category: 'Brakes',
        price: 249.99,
        image: 'https://placehold.co/600x600?text=Brake+Pads',
        description: 'High-quality brake pads for superior stopping power and durability. These premium brake pads are engineered to provide excellent performance and long life. Compatible with most vehicle models.',
        inStock: true,
        stock: 15
      }
    }
  },
  methods: {
    ...mapActions(['addToCart']),
    formatPrice(price) {
      return new Intl.NumberFormat('en-SA', {
        style: 'currency',
        currency: 'SAR'
      }).format(price);
    },
    increaseQuantity() {
      if (this.quantity < this.product.stock) {
        this.quantity++
      }
    },
    decreaseQuantity() {
      if (this.quantity > 1) {
        this.quantity--
      }
    }
  },
  mounted() {
    // In a real app, we would fetch product details from the backend API
    // this.fetchProduct(this.id);
  }
}
</script>