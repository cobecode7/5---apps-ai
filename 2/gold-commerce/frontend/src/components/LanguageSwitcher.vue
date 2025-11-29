<!-- src/components/LanguageSwitcher.vue -->
<template>
  <button 
    @click="toggleLanguage" 
    :class="buttonClass"
    :aria-label="currentLang === 'ar' ? 'Switch to English' : 'التحويل إلى العربية'"
  >
    {{ currentLang === 'ar' ? 'EN' : 'AR' }}
  </button>
</template>

<script>
import { ref, onMounted } from 'vue'
import { useStore } from 'vuex'

export default {
  name: 'LanguageSwitcher',
  props: {
    buttonClass: {
      type: String,
      default: 'bg-yellow-500 text-black px-3 py-1 rounded hover:bg-yellow-600 transition-colors'
    }
  },
  setup() {
    const store = useStore()
    const currentLang = ref('en')
    
    onMounted(() => {
      // Initialize the language based on stored preference or browser default
      const savedLang = localStorage.getItem('lang')
      const browserLang = navigator.language.startsWith('ar') ? 'ar' : 'en'
      const initialLang = savedLang || browserLang
      
      if (initialLang !== store.getters.currentLocale) {
        store.dispatch('changeLanguage', initialLang)
      }
      currentLang.value = initialLang
    })
    
    const toggleLanguage = () => {
      const newLang = currentLang.value === 'en' ? 'ar' : 'en'
      store.dispatch('changeLanguage', newLang)
      currentLang.value = newLang
    }
    
    return {
      currentLang,
      toggleLanguage
    }
  }
}
</script>