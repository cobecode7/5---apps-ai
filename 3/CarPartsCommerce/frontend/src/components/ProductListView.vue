<template>
  <div class="bg-white">
    <div class="max-w-2xl mx-auto pt-16 pb-24 px-4 sm:px-6 lg:max-w-7xl lg:pt-24 lg:px-8">
      <h1 class="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">Car Parts</h1>
      <p class="mt-4 max-w-3xl text-lg text-gray-700">
        Browse our collection of new and used car parts for all vehicle models.
      </p>

      <div class="mt-12 grid grid-cols-1 gap-y-10 gap-x-6 sm:grid-cols-2 lg:grid-cols-4 xl:gap-x-8">
        <div v-for="product in products" :key="product.id" class="group relative">
          <div class="w-full min-h-80 bg-gray-200 aspect-w-1 aspect-h-1 rounded-md overflow-hidden group-hover:opacity-75 lg:h-80 lg:aspect-none">
            <img :src="product.image || 'https://placehold.co/300x300'" :alt="product.title" class="w-full h-full object-center object-cover lg:w-full lg:h-full" />
          </div>
          <div class="mt-4 flex justify-between">
            <div>
              <h3 class="text-sm text-gray-700">
                <router-link :to="`/product/${product.id}`">
                  <span aria-hidden="true" class="absolute inset-0" />
                  {{ product.title }}
                </router-link>
              </h3>
              <p class="mt-1 text-sm text-gray-500">{{ product.category }}</p>
            </div>
            <p class="text-sm font-medium text-gray-900">{{ formatPrice(product.price) }} SAR</p>
          </div>
          <div class="mt-2">
            <button 
              @click="addToCart(product)"
              class="w-full bg-primary-600 border border-transparent rounded-md py-2 px-4 flex items-center justify-center text-sm font-medium text-white hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
            >
              Add to cart
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { mapActions } from 'vuex'

export default {
  name: 'ProductListView',
  data() {
    return {
      products: [
        {
          id: 1,
          title: 'Premium Brake Pads',
          category: 'Brakes',
          price: 249.99,
          image: 'https://placehold.co/300x300?text=Brake+Pads',
          description: 'High-quality brake pads for superior stopping power and durability.',
          inStock: true
        },
        {
          id: 2,
          title: 'Engine Oil Filter',
          category: 'Engine',
          price: 49.50,
          image: 'https://placehold.co/300x300?text=Oil+Filter',
          description: 'Premium engine oil filter for optimal engine performance.',
          inStock: true
        },
        {
          id: 3,
          title: 'LED Headlight Assembly',
          category: 'Lighting',
          price: 599.00,
          image: 'https://placehold.co/300x300?text=Headlight',
          description: 'Modern LED headlight assembly with improved visibility.',
          inStock: true
        },
        {
          id: 4,
          title: 'Spark Plugs Set',
          category: 'Engine',
          price: 129.99,
          image: 'https://placehold.co/300x300?text=Spark+Plugs',
          description: 'Complete set of high-performance spark plugs.',
          inStock: true
        }
      ]
    }
  },
  methods: {
    ...mapActions(['addToCart']),
    formatPrice(price) {
      return new Intl.NumberFormat('en-SA', {
        style: 'currency',
        currency: 'SAR'
      }).format(price);
    }
  },
  mounted() {
    // In a real app, we would fetch products from the backend API
    // this.fetchProducts();
  }
}
</script>