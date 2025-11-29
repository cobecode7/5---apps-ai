<template>
  <div id="app" dir="ltr" class="min-h-screen flex flex-col bg-gray-50">
    <!-- Header -->
    <header class="bg-white shadow-sm">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between h-16">
          <div class="flex items-center">
            <div class="flex-shrink-0 flex items-center">
              <h1 class="text-xl font-bold text-primary-600">CarPartsCommerce</h1>
            </div>
            <nav class="hidden md:ml-6 md:flex md:space-x-8">
              <router-link to="/" class="text-gray-900 hover:text-primary-600 px-1 pt-1 font-medium">Home</router-link>
              <router-link to="/products" class="text-gray-900 hover:text-primary-600 px-1 pt-1 font-medium">Products</router-link>
              <router-link v-if="user" to="/orders" class="text-gray-900 hover:text-primary-600 px-1 pt-1 font-medium">Orders</router-link>
              <router-link v-if="user" to="/profile" class="text-gray-900 hover:text-primary-600 px-1 pt-1 font-medium">Profile</router-link>
            </nav>
          </div>
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <router-link to="/cart" class="relative inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700">
                Cart
                <span v-if="cartItemCount > 0" class="ml-2 bg-secondary-100 text-secondary-800 text-xs font-semibold px-2 py-0.5 rounded-full">
                  {{ cartItemCount }}
                </span>
              </router-link>
            </div>
            <div class="hidden md:ml-4 md:flex md:items-center space-x-4">
              <button 
                v-if="!user" 
                @click="switchLanguage" 
                class="text-sm font-medium text-gray-700 hover:text-primary-600"
              >
                {{ language === 'ar' ? 'EN' : 'AR' }}
              </button>
              <div v-if="!user" class="ml-4">
                <router-link to="/login" class="text-sm font-medium text-gray-700 hover:text-primary-600">Sign in</router-link>
              </div>
              <div v-else class="ml-4 relative">
                <button @click="showUserMenu = !showUserMenu" class="flex text-sm rounded-full focus:outline-none">
                  <span class="sr-only">Open user menu</span>
                  <div class="h-8 w-8 rounded-full bg-gray-200 flex items-center justify-center">
                    <span class="text-gray-700 font-medium">{{ user.email.charAt(0).toUpperCase() }}</span>
                  </div>
                </button>
                
                <!-- User menu dropdown -->
                <div 
                  v-if="showUserMenu" 
                  class="origin-top-right absolute right-0 mt-2 w-48 rounded-md shadow-lg py-1 bg-white ring-1 ring-black ring-opacity-5 z-50"
                >
                  <div class="px-4 py-2 border-b">
                    <p class="text-sm font-medium text-gray-900">{{ user.email }}</p>
                    <p class="text-xs text-gray-500">{{ user.role }}</p>
                  </div>
                  <router-link 
                    to="/profile" 
                    class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    @click="showUserMenu = false"
                  >
                    Your Profile
                  </router-link>
                  <router-link 
                    to="/orders" 
                    class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    @click="showUserMenu = false"
                  >
                    Order History
                  </router-link>
                  <button
                    @click="logout"
                    class="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    Sign out
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>

    <!-- Main Content -->
    <main class="flex-grow">
      <router-view />
    </main>

    <!-- Footer -->
    <footer class="bg-white">
      <div class="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div class="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div>
            <h3 class="text-sm font-semibold text-gray-500 tracking-wider uppercase">Products</h3>
            <ul class="mt-4 space-y-4">
              <li><a href="#" class="text-base text-gray-500 hover:text-gray-900">New Parts</a></li>
              <li><a href="#" class="text-base text-gray-500 hover:text-gray-900">Used Parts</a></li>
              <li><a href="#" class="text-base text-gray-500 hover:text-gray-900">Engine Parts</a></li>
              <li><a href="#" class="text-base text-gray-500 hover:text-gray-900">Body Parts</a></li>
            </ul>
          </div>
          <div>
            <h3 class="text-sm font-semibold text-gray-500 tracking-wider uppercase">Company</h3>
            <ul class="mt-4 space-y-4">
              <li><a href="#" class="text-base text-gray-500 hover:text-gray-900">About</a></li>
              <li><a href="#" class="text-base text-gray-500 hover:text-gray-900">Careers</a></li>
              <li><a href="#" class="text-base text-gray-500 hover:text-gray-900">Contact Us</a></li>
            </ul>
          </div>
          <div>
            <h3 class="text-sm font-semibold text-gray-500 tracking-wider uppercase">Support</h3>
            <ul class="mt-4 space-y-4">
              <li><a href="#" class="text-base text-gray-500 hover:text-gray-900">FAQs</a></li>
              <li><a href="#" class="text-base text-gray-500 hover:text-gray-900">Shipping</a></li>
              <li><a href="#" class="text-base text-gray-500 hover:text-gray-900">Returns</a></li>
            </ul>
          </div>
          <div>
            <h3 class="text-sm font-semibold text-gray-500 tracking-wider uppercase">Legal</h3>
            <ul class="mt-4 space-y-4">
              <li><a href="#" class="text-base text-gray-500 hover:text-gray-900">Privacy</a></li>
              <li><a href="#" class="text-base text-gray-500 hover:text-gray-900">Terms</a></li>
            </ul>
          </div>
        </div>
        <div class="mt-8 border-t border-gray-200 pt-8 md:flex md:items-center md:justify-between">
          <div class="flex space-x-6 md:order-2">
            <!-- Social media icons can go here -->
          </div>
          <p class="mt-8 text-base text-gray-400 md:mt-0 md:order-1">
            &copy; {{ new Date().getFullYear() }} CarPartsCommerce. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  </div>
</template>

<script>
import { mapState, mapActions } from 'vuex'

export default {
  name: 'App',
  data() {
    return {
      showUserMenu: false,
    }
  },
  computed: {
    ...mapState(['user', 'cartItemCount', 'language']),
  },
  methods: {
    ...mapActions(['setLanguage']),
    logout() {
      this.$store.commit('SET_USER', null)
      localStorage.removeItem('token')
      this.$router.push('/')
    },
    switchLanguage() {
      const newLang = this.language === 'en' ? 'ar' : 'en'
      this.setLanguage(newLang)
      
      // For now, just change direction attribute
      document.documentElement.dir = newLang === 'ar' ? 'rtl' : 'ltr'
      
      // In a real app, you would load the appropriate translations
    }
  },
  mounted() {
    // Check if user is logged in
    const token = localStorage.getItem('token')
    if (token) {
      // In a real app, you would verify the token and get user details
      // For now, we'll just set a placeholder user
      this.$store.commit('SET_USER', { email: 'user@example.com', role: 'customer' })
    }
  }
}
</script>