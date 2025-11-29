<!-- src/views/HomeView.vue -->
<template>
  <div class="home">
    <section class="hero bg-yellow-500 text-white py-20">
      <div class="container mx-auto text-center">
        <h1 class="text-4xl font-bold mb-4">{{ $t('home.welcome') }}</h1>
        <p class="text-xl mb-8">{{ $t('app.tagline') }}</p>
        <router-link 
          to="/products" 
          class="bg-gray-900 text-white px-6 py-3 rounded-lg font-semibold hover:bg-gray-700 transition duration-300"
        >
          {{ $t('home.shop_now') }}
        </router-link>
      </div>
    </section>

    <section class="featured-products py-16">
      <div class="container mx-auto">
        <h2 class="text-3xl font-bold text-center mb-12">{{ $t('home.featured_products') }}</h2>
        
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <!-- Product items will be loaded dynamically -->
          <div 
            v-for="product in featuredProducts" 
            :key="product.id"
            class="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300"
          >
            <img 
              :src="product.image_url || '/placeholder-product.jpg'" 
              :alt="locale === 'ar' ? product.name_ar : product.name_en"
              class="w-full h-48 object-cover"
            >
            <div class="p-4">
              <h3 class="font-bold text-lg mb-2">{{ locale === 'ar' ? product.name_ar : product.name_en }}</h3>
              <p class="text-gray-600 mb-2">{{ locale === 'ar' ? product.description_ar : product.description_en }}</p>
              <div class="flex justify-between items-center mt-4">
                <span class="text-yellow-600 font-bold">{{ $t('products.price', { price: product.price }) }}</span>
                <button 
                  @click="addToCart(product)"
                  class="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded"
                >
                  {{ $t('products.add_to_cart') }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="about py-16 bg-gray-100">
      <div class="container mx-auto text-center">
        <h2 class="text-3xl font-bold mb-6">{{ $t('home.about') }}</h2>
        <p class="text-lg max-w-3xl mx-auto">{{ $t('home.about_text') }}</p>
      </div>
    </section>
  </div>
</template>

<script>
import { computed } from 'vue'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'

export default {
  name: 'HomeView',
  setup() {
    const store = useStore()
    const router = useRouter()
    
    // Mock featured products - in real app, these would come from API
    const featuredProducts = [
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
        category_id: 1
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
        category_id: 2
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
        category_id: 3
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
        category_id: 4
      }
    ]
    
    const locale = computed(() => store.getters.currentLocale)
    
    const addToCart = (product) => {
      const cartItem = {
        product: product,
        quantity: 1
      }
      
      store.dispatch('addToCart', cartItem)
        .then(() => {
          // Show success message or redirect to cart
          console.log('Product added to cart successfully')
        })
        .catch(error => {
          console.error('Error adding product to cart:', error)
        })
    }
    
    return {
      featuredProducts,
      locale,
      addToCart
    }
  }
}
</script>