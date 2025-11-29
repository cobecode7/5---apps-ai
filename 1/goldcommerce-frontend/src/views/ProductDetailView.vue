<template>
  <div class="bg-white">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="py-12 lg:grid lg:grid-cols-2 lg:gap-x-8 lg:items-start">
        <!-- Image gallery -->
        <div class="flex flex-col-reverse">
          <div class="max-w-2xl mx-auto sm:block lg:max-w-none">
            <div class="grid grid-cols-4 gap-6">
              <div v-for="image in productImages" :key="image.id" class="relative h-24 bg-white border border-gray-200 rounded-md flex items-center justify-center">
                <img :src="image.src" :alt="image.title" class="w-full h-full object-center object-cover">
              </div>
            </div>

            <div class="mt-6 w-full h-96 sm:rounded-lg sm:overflow-hidden lg:relative lg:h-full">
              <img :src="featuredImage" :alt="product.name" class="w-full h-full object-center object-cover lg:absolute lg:h-full lg:w-full">
            </div>
          </div>
        </div>

        <!-- Product info -->
        <div class="mt-10 px-4 sm:px-0 sm:mt-16 lg:mt-0">
          <h1 class="text-3xl font-extrabold tracking-tight text-gray-900">{{ product.name }}</h1>

          <div class="mt-3">
            <h2 class="sr-only">Product information</h2>
            <p class="text-3xl text-gray-900">{{ formatPrice(product.selling_price) }}</p>
          </div>

          <div class="mt-6">
            <h3 class="sr-only">Description</h3>
            <div class="text-base text-gray-700 space-y-6" v-html="product.description"></div>
          </div>

          <form class="mt-6">
            <!-- Product form -->
            <div class="mt-10 flex sm:flex-col1">
              <button
                type="button"
                @click="addToCart"
                class="flex-1 bg-indigo-600 border border-transparent rounded-md py-3 px-8 flex items-center justify-center text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:w-full sm:flex-none"
              >
                Add to cart
              </button>
            </div>
          </form>

          <section class="mt-10">
            <h3 class="text-sm font-medium text-gray-900">Details</h3>

            <div class="mt-4 space-y-6">
              <ul role="list" class="pl-4 list-disc text-sm text-gray-600 space-y-2">
                <li><strong>Weight:</strong> {{ product.base_weight }}g</li>
                <li><strong>Karat:</strong> {{ product.purity_karat }}K</li>
                <li><strong>Gold Price per Gram:</strong> {{ formatPrice(product.gold_price_per_gram) }} SAR</li>
                <li><strong>Markup:</strong> {{ product.markup_percentage }}%</li>
                <li><strong>Calculated Purity:</strong> {{ product.calculated_purity }}</li>
              </ul>
            </div>
          </section>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { productsAPI, cartAPI } from '../services/api'
import apiClient from '../services/api'

export default {
  name: 'ProductDetailView',
  setup(props) {
    const route = useRoute()
    const router = useRouter()
    const product = ref({})
    const loading = ref(true)
    const error = ref(null)
    
    // Mock product images for now
    const productImages = ref([
      { id: 1, src: 'https://placehold.co/400x400', title: 'Image 1' },
      { id: 2, src: 'https://placehold.co/400x400', title: 'Image 2' },
      { id: 3, src: 'https://placehold.co/400x400', title: 'Image 3' },
      { id: 4, src: 'https://placehold.co/400x400', title: 'Image 4' },
    ])
    
    const featuredImage = ref('https://placehold.co/600x600')
    
    const fetchProduct = async () => {
      try {
        loading.value = true
        error.value = null
        
        // In a real implementation, we'd use the ID from the route
        const productId = route.params.id
        const response = await productsAPI.getProduct(productId)
        product.value = response.data
      } catch (err) {
        console.error('Error fetching product:', err)
        error.value = 'Failed to load product details. Please try again later.'
      } finally {
        loading.value = false
      }
    }
    
    const addToCart = async () => {
      try {
        // Get an available inventory item for this product
        // For now, we'll just fetch inventory items and pick the first available one
        // In a real implementation, the user might select which specific piece to add
        const response = await apiClient.get(`/inventory/inventory/`, {
          params: {
            product__id: route.params.id, // Filter by product ID
            status: 'available'  // Only select available items
          }
        });

        if (response.data && response.data.results && response.data.results.length > 0) {
          const firstAvailableItem = response.data.results[0];
          await cartAPI.addToCart({
            inventory_item_id: firstAvailableItem.id,
            quantity: 1
          });

          // Show success message
          alert('Product added to cart!');
        } else {
          alert('This product is currently out of stock.');
        }
      } catch (err) {
        console.error('Error adding to cart:', err);
        // Check if it's an authentication error
        if (err.response?.status === 401 || err.response?.status === 403) {
          if (confirm('Please log in to add items to your cart. Would you like to go to the login page now?')) {
            // Navigate to login page
            router.push('/login');
          }
        } else {
          alert('Failed to add product to cart. Please try again.');
        }
      }
    }
    
    const formatPrice = (price) => {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'SAR',
      }).format(price)
    }
    
    onMounted(() => {
      fetchProduct()
    })
    
    return {
      product,
      productImages,
      featuredImage,
      loading,
      error,
      addToCart,
      formatPrice,
      router
    }
  }
}
</script>