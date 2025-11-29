<!-- src/views/ProductDetailView.vue -->
<template>
  <div class="product-detail-page">
    <div class="container mx-auto py-8">
      <div v-if="loading" class="flex justify-center items-center py-10">
        <p class="text-xl">Loading product...</p>
      </div>
      
      <div v-else-if="!product" class="text-center py-10">
        <p class="text-xl">Product not found</p>
        <router-link to="/products" class="text-yellow-600 hover:underline mt-4 inline-block">
          Back to products
        </router-link>
      </div>
      
      <div v-else class="bg-white rounded-lg shadow overflow-hidden">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-8 p-6">
          <!-- Product Image -->
          <div class="flex justify-center">
            <div class="bg-gray-100 rounded-lg p-4 w-full max-w-md">
              <img 
                :src="product.image_url || '/placeholder-product.jpg'" 
                :alt="locale === 'ar' ? product.name_ar : product.name_en"
                class="w-full h-auto object-contain"
              >
            </div>
          </div>
          
          <!-- Product Details -->
          <div>
            <h1 class="text-3xl font-bold mb-2">
              {{ locale === 'ar' ? product.name_ar : product.name_en }}
            </h1>
            
            <div class="mb-4">
              <p class="text-yellow-600 text-2xl font-bold">{{ product.price }} SAR</p>
              <div class="flex items-center mt-1">
                <span class="text-gray-600 mr-4">{{ $t('products.weight', { weight: product.weight }) }}g</span>
                <span class="text-gray-600">{{ $t('products.carat', { carat: product.carat }) }}k</span>
              </div>
            </div>
            
            <div class="mb-6">
              <h3 class="text-lg font-medium mb-2">Description</h3>
              <p class="text-gray-700">
                {{ locale === 'ar' ? product.description_ar : product.description_en }}
              </p>
            </div>
            
            <div class="mb-6">
              <div class="flex items-center">
                <span 
                  :class="[
                    'px-3 py-1 rounded-full text-sm font-medium',
                    product.stock > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  ]"
                >
                  {{ product.stock > 0 ? 'In Stock' : 'Out of Stock' }}
                </span>
                <span class="ml-3 text-gray-600" v-if="product.stock > 0">
                  {{ product.stock }} available
                </span>
              </div>
            </div>
            
            <div class="flex items-center space-x-4 mb-6">
              <div class="flex items-center">
                <button
                  @click="decreaseQuantity"
                  :disabled="quantity <= 1"
                  class="w-10 h-10 rounded-l border border-gray-300 bg-gray-100 flex items-center justify-center disabled:opacity-50"
                >
                  -
                </button>
                <input
                  type="number"
                  v-model="quantity"
                  min="1"
                  :max="product.stock"
                  class="w-16 h-10 text-center border-t border-b border-gray-300"
                />
                <button
                  @click="increaseQuantity"
                  :disabled="quantity >= product.stock"
                  class="w-10 h-10 rounded-r border border-gray-300 bg-gray-100 flex items-center justify-center disabled:opacity-50"
                >
                  +
                </button>
              </div>
              
              <button
                @click="addToCart"
                :disabled="product.stock <= 0 || quantity > product.stock"
                :class="[
                  'flex-1 py-3 px-6 rounded-lg font-medium text-white',
                  product.stock <= 0 || quantity > product.stock
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-yellow-500 hover:bg-yellow-600'
                ]"
              >
                {{ $t('products.add_to_cart') }}
              </button>
            </div>
            
            <div class="border-t border-gray-200 pt-6">
              <h3 class="text-lg font-medium mb-3">Product Details</h3>
              <ul class="space-y-2 text-gray-700">
                <li class="flex">
                  <span class="w-32 text-gray-500">Weight:</span>
                  <span>{{ product.weight }}g</span>
                </li>
                <li class="flex">
                  <span class="w-32 text-gray-500">Carat:</span>
                  <span>{{ product.carat }}k</span>
                </li>
                <li class="flex">
                  <span class="w-32 text-gray-500">Purity:</span>
                  <span>{{ ((product.carat / 24) * 100).toFixed(1) }}% pure gold</span>
                </li>
                <li class="flex">
                  <span class="w-32 text-gray-500">SKU:</span>
                  <span>{{ product.id }}</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Related Products -->
      <div class="mt-12" v-if="relatedProducts.length > 0">
        <h2 class="text-2xl font-bold mb-6">Related Products</h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          <div 
            v-for="product in relatedProducts" 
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
                <p class="text-yellow-600 font-bold">{{ product.price }} SAR</p>
                <span class="text-gray-500 text-sm">{{ product.weight }}g, {{ product.carat }}k</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { useStore } from 'vuex'
import { useRouter, useRoute } from 'vue-router'

export default {
  name: 'ProductDetailView',
  setup() {
    const store = useStore()
    const router = useRouter()
    const route = useRoute()
    
    // State
    const product = ref(null)
    const relatedProducts = ref([])
    const loading = ref(true)
    const quantity = ref(1)
    
    // Computed
    const locale = computed(() => store.getters.currentLocale)
    
    // Methods
    const fetchProduct = async () => {
      try {
        loading.value = true
        // In a real app, this would fetch from the backend API
        // For demo, we'll use mock data based on route parameter
        
        // Just using mock data for demo purposes
        product.value = {
          id: 1,
          name_ar: "خاتم ذهبي",
          name_en: "Gold Ring",
          description_ar: "خاتم ذهبي أنيق مصنوع من الذهب عيار 21 مثالي للاستخدام اليومي أو كهدية مميزة.",
          description_en: "Elegant gold ring made of 21k gold, perfect for daily wear or as a special gift.",
          price: 1250.00,
          weight: 5.2,
          carat: 21,
          image_url: "/gold-ring.jpg",
          category_id: 1,
          stock: 5
        }
        
        // Generate related products (in a real app, this would come from API)
        relatedProducts.value = [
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
        console.error('Error fetching product:', error)
      } finally {
        loading.value = false
      }
    }
    
    const addToCart = () => {
      if (product.value.stock <= 0 || quantity.value > product.value.stock) return
      
      const cartItem = {
        product: product.value,
        quantity: quantity.value
      }
      
      store.dispatch('addToCart', cartItem)
        .then(() => {
          console.log('Product added to cart successfully')
          router.push('/cart') // Redirect to cart after adding
        })
        .catch(error => {
          console.error('Error adding product to cart:', error)
        })
    }
    
    const increaseQuantity = () => {
      if (quantity.value < product.value.stock) {
        quantity.value++
      }
    }
    
    const decreaseQuantity = () => {
      if (quantity.value > 1) {
        quantity.value--
      }
    }
    
    onMounted(() => {
      fetchProduct()
    })
    
    return {
      product,
      relatedProducts,
      loading,
      quantity,
      locale,
      addToCart,
      increaseQuantity,
      decreaseQuantity
    }
  }
}
</script>