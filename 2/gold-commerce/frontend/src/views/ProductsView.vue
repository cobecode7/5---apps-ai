<!-- src/views/ProductsView.vue -->
<template>
  <div class="products-page">
    <div class="container mx-auto py-8">
      <h1 class="text-3xl font-bold mb-8">{{ $t('products.title') }}</h1>
      
      <!-- Search and Filter Section -->
      <div class="mb-8 p-4 bg-white rounded-lg shadow flex flex-col md:flex-row gap-4">
        <div class="flex-1">
          <input
            v-model="searchQuery"
            :placeholder="$t('products.search_placeholder')"
            class="w-full px-4 py-2 border border-gray-300 rounded-lg"
            @input="searchProducts"
          >
        </div>
        
        <div>
          <select 
            v-model="selectedCategory" 
            class="px-4 py-2 border border-gray-300 rounded-lg"
            @change="filterByCategory"
          >
            <option value="">{{ $t('products.filter_by_category') }}</option>
            <option v-for="category in categories" :key="category.id" :value="category.id">
              {{ locale === 'ar' ? category.name_ar : category.name_en }}
            </option>
          </select>
        </div>
      </div>
      
      <!-- Products Grid -->
      <div v-if="loading" class="flex justify-center items-center py-10">
        <p class="text-xl">{{ $t('products.loading') }}</p>
      </div>
      
      <div v-else-if="filteredProducts.length === 0" class="text-center py-10">
        <p class="text-xl">{{ $t('products.no_products') }}</p>
      </div>
      
      <div v-else class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        <div 
          v-for="product in filteredProducts" 
          :key="product.id"
          class="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300"
        >
          <div class="h-48 bg-gray-200 flex items-center justify-center">
            <img 
              :src="product.image_url || '/placeholder-product.jpg'" 
              :alt="locale === 'ar' ? product.name_ar : product.name_en"
              class="w-full h-full object-contain"
            >
          </div>
          <div class="p-4">
            <h3 class="font-bold text-lg mb-1">{{ locale === 'ar' ? product.name_ar : product.name_en }}</h3>
            <p class="text-gray-600 text-sm mb-2">{{ locale === 'ar' ? product.description_ar : product.description_en }}</p>
            
            <div class="flex justify-between items-center mt-3">
              <div>
                <p class="text-yellow-600 font-bold">{{ $t('products.price', { price: product.price }) }}</p>
                <p class="text-gray-500 text-sm">{{ $t('products.weight', { weight: product.weight }) }}</p>
                <p class="text-gray-500 text-sm">{{ $t('products.carat', { carat: product.carat }) }}k</p>
              </div>
            </div>
            
            <div class="mt-4 flex justify-between items-center">
              <span 
                :class="['px-2 py-1 rounded text-xs', 
                  product.stock > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800']"
              >
                {{ product.stock > 0 ? $t('products.in_stock') : $t('products.out_of_stock') }}
              </span>
              
              <button
                @click="addToCart(product)"
                :disabled="product.stock <= 0"
                :class="[
                  'px-3 py-1 rounded text-white text-sm',
                  product.stock > 0 ? 'bg-yellow-500 hover:bg-yellow-600' : 'bg-gray-400 cursor-not-allowed'
                ]"
              >
                {{ $t('products.add_to_cart') }}
              </button>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Pagination -->
      <div v-if="totalPages > 1" class="mt-8 flex justify-center">
        <div class="flex space-x-2">
          <button
            v-for="page in totalPages"
            :key="page"
            @click="changePage(page)"
            :class="[
              'px-3 py-1 rounded',
              currentPage === page ? 'bg-yellow-500 text-white' : 'bg-gray-200'
            ]"
          >
            {{ page }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted, watch } from 'vue'
import { useStore } from 'vuex'
import axios from 'axios'

export default {
  name: 'ProductsView',
  setup() {
    const store = useStore()
    
    // State
    const products = ref([])
    const categories = ref([])
    const loading = ref(true)
    const searchQuery = ref('')
    const selectedCategory = ref('')
    const currentPage = ref(1)
    const itemsPerPage = ref(8) // Adjust as needed
    const totalPages = ref(1)
    
    // Computed
    const locale = computed(() => store.getters.currentLocale)
    
    // Filter products based on search and category
    const filteredProducts = computed(() => {
      let result = products.value
      
      // Apply search filter
      if (searchQuery.value) {
        const query = searchQuery.value.toLowerCase()
        result = result.filter(product => 
          (product.name_ar && product.name_ar.toLowerCase().includes(query)) ||
          (product.name_en && product.name_en.toLowerCase().includes(query)) ||
          (product.description_ar && product.description_ar.toLowerCase().includes(query)) ||
          (product.description_en && product.description_en.toLowerCase().includes(query))
        )
      }
      
      // Apply category filter
      if (selectedCategory.value) {
        result = result.filter(product => product.category_id == selectedCategory.value)
      }
      
      // Apply pagination
      const start = (currentPage.value - 1) * itemsPerPage.value
      const end = start + itemsPerPage.value
      totalPages.value = Math.ceil(result.length / itemsPerPage.value)
      return result.slice(start, end)
    })
    
    // Methods
    const fetchProducts = async () => {
      try {
        loading.value = true
        // In a real app, this would be the actual API endpoint
        // For demonstration, we'll use mock data
        products.value = [
          {
            id: 1,
            name_ar: "خاتم ذهبي",
            name_en: "Gold Ring",
            description_ar: "خاتم ذهبي عيار 21",
            description_en: "21K Gold Ring",
            price: 1250.00,
            weight: 5.2,
            carat: 21,
            image_url: "/gold-ring.jpg",
            category_id: 1,
            stock: 5
          },
          {
            id: 2,
            name_ar: "أساور ذهبية",
            name_en: "Gold Bracelets",
            description_ar: "أطقم أساور ذهبية مميزة",
            description_en: "Premium Gold Bracelets Set",
            price: 3400.00,
            weight: 12.5,
            carat: 22,
            image_url: "/gold-bracelet.jpg",
            category_id: 2,
            stock: 3
          },
          {
            id: 3,
            name_ar: "قلادة ذهبية",
            name_en: "Gold Necklace",
            description_ar: "قلادة ذهبية مزينة بالألماس",
            description_en: "Diamond-studded Gold Necklace",
            price: 8750.00,
            weight: 8.7,
            carat: 24,
            image_url: "/gold-necklace.jpg",
            category_id: 3,
            stock: 2
          },
          {
            id: 4,
            name_ar: "أقراط ذهبية",
            name_en: "Gold Earrings",
            description_ar: "أقراط ذهبية أنيقة",
            description_en: "Elegant Gold Earrings",
            price: 2100.00,
            weight: 3.4,
            carat: 22,
            image_url: "/gold-earrings.jpg",
            category_id: 4,
            stock: 7
          },
          {
            id: 5,
            name_ar: "سوار ماسي",
            name_en: "Diamond Bracelet",
            description_ar: "سوار ماسي فاخر",
            description_en: "Luxury Diamond Bracelet",
            price: 15000.00,
            weight: 10.2,
            carat: 24,
            image_url: "/diamond-bracelet.jpg",
            category_id: 2,
            stock: 1
          },
          {
            id: 6,
            name_ar: "ساعة ذهبية",
            name_en: "Gold Watch",
            description_ar: "ساعة يدوية ذهبية",
            description_en: "Gold Wristwatch",
            price: 12000.00,
            weight: 15.8,
            carat: 18,
            image_url: "/gold-watch.jpg",
            category_id: 5,
            stock: 4
          }
        ]
      } catch (error) {
        console.error('Error fetching products:', error)
      } finally {
        loading.value = false
      }
    }
    
    const fetchCategories = async () => {
      try {
        // In a real app, fetch categories from API
        categories.value = [
          { id: 1, name_ar: "خواتم", name_en: "Rings" },
          { id: 2, name_ar: "أساور", name_en: "Bracelets" },
          { id: 3, name_ar: "قلائد", name_en: "Necklaces" },
          { id: 4, name_ar: "أقراط", name_en: "Earrings" },
          { id: 5, name_ar: "ساعات", name_en: "Watches" }
        ]
      } catch (error) {
        console.error('Error fetching categories:', error)
      }
    }
    
    const addToCart = (product) => {
      if (product.stock <= 0) return
      
      const cartItem = {
        product: product,
        quantity: 1
      }
      
      store.dispatch('addToCart', cartItem)
        .then(() => {
          console.log('Product added to cart successfully')
        })
        .catch(error => {
          console.error('Error adding product to cart:', error)
        })
    }
    
    const searchProducts = () => {
      // Reset to first page when searching
      currentPage.value = 1
    }
    
    const filterByCategory = () => {
      // Reset to first page when filtering by category
      currentPage.value = 1
    }
    
    const changePage = (page) => {
      currentPage.value = page
      // Scroll to top of products
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
    
    // Initialize data
    onMounted(() => {
      fetchProducts()
      fetchCategories()
    })
    
    // Watch for locale changes to potentially reload data
    watch(locale, () => {
      // In a real app, we might want to refresh data when locale changes
    })
    
    return {
      products,
      filteredProducts,
      categories,
      loading,
      searchQuery,
      selectedCategory,
      currentPage,
      totalPages,
      locale,
      addToCart,
      searchProducts,
      filterByCategory,
      changePage
    }
  }
}
</script>