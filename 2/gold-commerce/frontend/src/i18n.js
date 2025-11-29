// src/i18n.js
import { createI18n } from 'vue-i18n'
import en from './locales/en.json'
import ar from './locales/ar.json'

const i18n = createI18n({
  locale: localStorage.getItem('lang') || 'en', // Get locale from localStorage or default to 'en'
  fallbackLocale: 'en', // Set fallback locale
  messages: {
    en,
    ar
  },
  // Right-to-left support for Arabic
  legacy: false, // Use Composition API
  globalInjection: true, // Make the i18n instance globally available
})

// Update document direction when locale changes
i18n.global.locale = (locale) => {
  document.dir = locale === 'ar' ? 'rtl' : 'ltr'
  document.documentElement.lang = locale
  localStorage.setItem('lang', locale)
}

export default i18n