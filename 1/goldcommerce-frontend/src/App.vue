<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Header -->
    <header class="bg-white shadow">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between items-center h-16">
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <h1 class="text-xl font-bold text-gray-900">GoldCommerce</h1>
            </div>
            <nav class="ml-6">
              <div class="flex space-x-4">
                <router-link to="/" class="text-gray-700 hover:bg-gray-100 px-3 py-2 rounded-md text-sm font-medium">{{ t('home') }}</router-link>
                <router-link to="/products" class="text-gray-700 hover:bg-gray-100 px-3 py-2 rounded-md text-sm font-medium">{{ t('products') }}</router-link>
                <router-link to="/cart" class="text-gray-700 hover:bg-gray-100 px-3 py-2 rounded-md text-sm font-medium">{{ t('cart') }}</router-link>
                <router-link to="/profile" class="text-gray-700 hover:bg-gray-100 px-3 py-2 rounded-md text-sm font-medium">{{ t('profile') }}</router-link>
              </div>
            </nav>
          </div>
          <div class="flex items-center">
            <button
              @click="switchLanguage(currentLanguage === 'ar' ? 'en' : 'ar')"
              class="text-gray-700 hover:bg-gray-100 px-3 py-2 rounded-md text-sm font-medium"
            >
              {{ currentLanguage === 'ar' ? 'EN' : 'AR' }}
            </button>
            <template v-if="!isLoggedIn">
              <!-- Show login/register buttons when not logged in -->
              <div class="flex items-center space-x-4">
                <router-link to="/login" class="text-gray-700 hover:bg-gray-100 px-3 py-2 rounded-md text-sm font-medium">{{ t('login') }}</router-link>
                <router-link to="/register" class="text-gray-700 hover:bg-gray-100 px-3 py-2 rounded-md text-sm font-medium">{{ t('register') }}</router-link>
              </div>
            </template>
            <template v-else>
              <!-- Show user menu when logged in -->
              <div class="ml-4 relative">
                <button
                  @click="showAuthMenu = !showAuthMenu"
                  class="flex text-sm bg-gray-200 rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  <span class="sr-only">Open user menu</span>
                  <div class="h-8 w-8 rounded-full bg-gray-300 flex items-center justify-center">
                    <span class="text-gray-700 font-medium">U</span>
                  </div>
                </button>

                <div
                  v-if="showAuthMenu"
                  class="origin-top-right absolute right-0 mt-2 w-48 rounded-md shadow-lg py-1 bg-white ring-1 ring-black ring-opacity-5"
                >
                  <a href="#" @click="logout" class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">{{ t('logout') }}</a>
                </div>
              </div>
            </template>
          </div>
        </div>
      </div>
    </header>

    <!-- Main Content -->
    <main>
      <router-view />
    </main>

    <!-- Footer -->
    <footer class="bg-white">
      <div class="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div class="md:flex md:items-center md:justify-between">
          <div class="flex justify-center md:justify-start">
            <p class="text-center text-base text-gray-500">
              &copy; 2025 GoldCommerce. {{ t('allRightsReserved') }}
            </p>
          </div>
        </div>
      </div>
    </footer>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue'
import useLanguage from './composables/useLanguage'

export default {
  name: 'App',
  setup() {
    const { currentLanguage, switchLanguage, t, initLanguage } = useLanguage()
    const showAuthMenu = ref(false)
    const isLoggedIn = ref(false)

    const logout = () => {
      // Clear authentication from localStorage/session
      localStorage.removeItem('token')
      isLoggedIn.value = false
      showAuthMenu.value = false
    }

    // Check if user is logged in
    onMounted(() => {
      const token = localStorage.getItem('token')
      isLoggedIn.value = !!token

      // Initialize language
      initLanguage()
    })

    return {
      showAuthMenu,
      currentLanguage,
      isLoggedIn,
      switchLanguage,
      logout,
      t
    }
  }
}
</script>