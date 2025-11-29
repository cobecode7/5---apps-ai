<!-- src/App.vue -->
<template>
  <div id="app" :class="{'rtl': $i18n.locale === 'ar'}" :dir="$i18n.locale === 'ar' ? 'rtl' : 'ltr'">
    <nav class="bg-gray-800 text-white p-4">
      <div class="container mx-auto flex justify-between items-center">
        <div class="flex items-center">
          <h1 class="text-xl font-bold">{{ $t('app.name') }}</h1>
        </div>

        <div class="flex items-center space-x-4">
          <router-link to="/" class="hover:text-yellow-300">{{ $t('nav.home') }}</router-link>
          <router-link to="/products" class="hover:text-yellow-300">{{ $t('nav.products') }}</router-link>
          <router-link to="/cart" class="hover:text-yellow-300 relative">
            {{ $t('nav.cart') }}
            <span v-if="cartCount > 0" class="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs">
              {{ cartCount }}
            </span>
          </router-link>
          <router-link to="/orders" class="hover:text-yellow-300">{{ $t('nav.orders') }}</router-link>
          <LanguageSwitcher />
        </div>
      </div>
    </nav>

    <main class="container mx-auto py-6">
      <router-view />
    </main>

    <footer class="bg-gray-800 text-white py-6 mt-10">
      <div class="container mx-auto text-center">
        <p>{{ $t('footer.copyright') }}</p>
      </div>
    </footer>
  </div>
</template>

<script>
import { useStore } from 'vuex'
import { computed, onMounted } from 'vue'
import LanguageSwitcher from './components/LanguageSwitcher.vue'

export default {
  name: 'App',
  components: {
    LanguageSwitcher
  },
  setup() {
    const store = useStore()

    const cartCount = computed(() => store.getters.cartItemCount)

    onMounted(() => {
      // Load initial cart count
      store.dispatch('loadCartCount')
    })

    return {
      cartCount
    }
  }
}
</script>

<style>
#app {
  font-family: Avenir, Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
</style>