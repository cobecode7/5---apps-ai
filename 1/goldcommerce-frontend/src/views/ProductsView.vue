<template>
  <div class="bg-white">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex items-baseline justify-between border-b border-gray-200 pb-6 pt-16">
        <h1 class="text-4xl font-bold tracking-tight text-gray-900">Our Products</h1>
        <div class="flex items-center">
          <div class="relative inline-block text-left">
            <div>
              <button type="button" @click="showFilters = !showFilters" class="group inline-flex justify-center text-sm font-medium text-gray-700 hover:text-gray-900" id="menu-button" aria-expanded="false" aria-haspopup="true">
                Filters
                <svg class="-mr-1 ml-1 h-5 w-5 text-gray-400 group-hover:text-gray-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      <section aria-labelledby="products-heading" class="pb-24 pt-6">
        <h2 id="products-heading" class="sr-only">Products</h2>

        <div class="grid grid-cols-1 lg:grid-cols-4 gap-x-8 gap-y-10">
          <!-- Filters sidebar -->
          <div v-show="showFilters" class="hidden lg:block">
            <h3 class="font-medium text-gray-900">Categories</h3>
            <ul role="list" class="space-y-4 mt-4">
              <li v-for="category in categories" :key="category.id">
                <button
                  @click="filterByCategory(category.id)"
                  :class="{'text-indigo-600': activeCategory === category.id}"
                  class="text-sm text-gray-600 hover:text-gray-900"
                >
                  {{ category.name }}
                </button>
              </li>
            </ul>

            <h3 class="mt-8 font-medium text-gray-900">Karat</h3>
            <ul role="list" class="space-y-4 mt-4">
              <li v-for="karat in karats" :key="karat">
                <button
                  @click="filterByKarat(karat)"
                  :class="{'text-indigo-600': activeKarat === karat}"
                  class="text-sm text-gray-600 hover:text-gray-900"
                >
                  {{ karat }}K
                </button>
              </li>
            </ul>
          </div>

          <!-- Product grid -->
          <div v-if="loading" class="flex justify-center items-center col-span-3 h-64">
            <div class="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
          </div>

          <div v-else-if="error" class="col-span-3 bg-red-50 border-l-4 border-red-400 p-4 mb-4">
            <div class="flex">
              <div class="flex-shrink-0">
                <svg class="h-5 w-5 text-red-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                  <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd" />
                </svg>
              </div>
              <div class="ml-3">
                <p class="text-sm text-red-700">
                  {{ error }}
                </p>
              </div>
            </div>
          </div>

          <div v-else class="col-span-3 grid grid-cols-1 gap-y-10 sm:grid-cols-2 gap-x-6 lg:grid-cols-3 xl:gap-x-8">
            <!-- Search bar -->
            <div class="col-span-3">
              <div class="relative">
                <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg class="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                    <path fill-rule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clip-rule="evenodd" />
                  </svg>
                </div>
                <input
                  v-model="searchQuery"
                  @input="searchProducts"
                  type="text"
                  placeholder="Search products..."
                  class="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                >
              </div>
            </div>

            <div
              v-for="product in filteredProducts"
              :key="product.id"
              class="group relative bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden"
            >
              <div class="w-full min-h-80 aspect-w-1 aspect-h-1 rounded-md overflow-hidden group-hover:opacity-75 lg:h-80 lg:aspect-none">
                <img
                  :src="product.image || 'https://placehold.co/400x400'"
                  :alt="product.name"
                  class="w-full h-full object-center object-cover lg:w-full lg:h-full"
                >
              </div>
              <div class="mt-4 px-4 pb-4">
                <h3 class="text-sm text-gray-700">
                  <router-link :to="`/product/${product.id}`">
                    <span aria-hidden="true" class="absolute inset-0" />
                    {{ product.name }}
                  </router-link>
                </h3>
                <div class="mt-1 flex justify-between">
                  <p class="text-sm font-medium text-gray-900">{{ formatPrice(product.selling_price) }}</p>
                  <p class="text-sm text-gray-500">Karat: {{ product.purity_karat }}K</p>
                </div>
                <p class="text-sm text-gray-500 mt-1">Weight: {{ product.base_weight }}g</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, computed } from 'vue'
import { productsAPI } from '../services/api'

export default {
  name: 'ProductsView',
  setup() {
    const products = ref([])
    const loading = ref(true)
    const error = ref(null)
    const showFilters = ref(false)
    const searchQuery = ref('')
    const activeCategory = ref(null)
    const activeKarat = ref(null)

    // Mock categories and karats for filtering - in a real app, these would come from the API
    const categories = ref([
      { id: 1, name: 'Rings' },
      { id: 2, name: 'Necklaces' },
      { id: 3, name: 'Bracelets' },
      { id: 4, name: 'Earrings' },
      { id: 5, name: 'Chains' }
    ])

    const karats = [24, 22, 21, 18, 14, 10]

    const fetchProducts = async () => {
      try {
        loading.value = true
        error.value = null

        // Fetch products from the backend
        const response = await productsAPI.getProducts()
        products.value = response.data.results || []
      } catch (err) {
        console.error('Error fetching products:', err)
        error.value = 'Failed to load products. Please try again later.'
      } finally {
        loading.value = false
      }
    }

    // Computed property to filter products based on search, category and karat
    const filteredProducts = computed(() => {
      let result = [...products.value]

      // Apply search filter
      if (searchQuery.value) {
        const query = searchQuery.value.toLowerCase()
        result = result.filter(product =>
          product.name.toLowerCase().includes(query) ||
          product.description.toLowerCase().includes(query)
        )
      }

      // Apply category filter
      if (activeCategory.value) {
        result = result.filter(product => product.category_id === activeCategory.value)
      }

      // Apply karat filter
      if (activeKarat.value) {
        result = result.filter(product => product.purity_karat === activeKarat.value)
      }

      return result
    })

    const filterByCategory = (categoryId) => {
      activeCategory.value = activeCategory.value === categoryId ? null : categoryId
    }

    const filterByKarat = (karatValue) => {
      activeKarat.value = activeKarat.value === karatValue ? null : karatValue
    }

    const searchProducts = () => {
      // The search is handled by the computed property
    }

    onMounted(() => {
      fetchProducts()
    })

    const formatPrice = (price) => {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'SAR',
      }).format(price)
    }

    return {
      products,
      filteredProducts,
      loading,
      error,
      showFilters,
      searchQuery,
      activeCategory,
      activeKarat,
      categories,
      karats,
      filterByCategory,
      filterByKarat,
      searchProducts,
      formatPrice
    }
  }
}
</script>