// src/store/index.js
import { createStore } from 'vuex'
import axios from 'axios'

// Base API URL - in production, this would come from environment variables
const API_BASE_URL = process.env.VUE_APP_API_URL || 'http://localhost:8080/api/v1'

export default createStore({
  state: {
    locale: localStorage.getItem('lang') || 'en', // Default language from localStorage
    cart: {
      items: [],
      total: 0
    },
    cartCount: 0
  },

  getters: {
    currentLocale: state => state.locale,
    cartItems: state => state.cart.items,
    cartTotal: state => state.cart.total,
    cartItemCount: state => state.cartCount,
    isKYCRequired: state => state.cart.total > 50000 // 50,000 SAR threshold
  },

  mutations: {
    SET_LOCALE(state, locale) {
      state.locale = locale
      // Update document direction for RTL languages
      document.dir = locale === 'ar' ? 'rtl' : 'ltr'
      document.documentElement.lang = locale
      // Save preference to localStorage
      localStorage.setItem('lang', locale)
    },

    SET_CART(state, cart) {
      state.cart = cart
    },

    SET_CART_COUNT(state, count) {
      state.cartCount = count
    },

    ADD_TO_CART(state, item) {
      // Check if item already exists in cart
      const existingItem = state.cart.items.find(cartItem => cartItem.product.id === item.product.id)

      if (existingItem) {
        existingItem.quantity += item.quantity
        existingItem.price = existingItem.product.price * existingItem.quantity
      } else {
        state.cart.items.push(item)
      }

      // Update cart total
      state.cart.total = state.cart.items.reduce((total, item) => total + item.price, 0)
    },

    REMOVE_FROM_CART(state, productId) {
      state.cart.items = state.cart.items.filter(item => item.product.id !== productId)
      state.cart.total = state.cart.items.reduce((total, item) => total + item.price, 0)
    },

    UPDATE_CART_ITEM(state, { productId, quantity }) {
      const item = state.cart.items.find(item => item.product.id === productId)
      if (item) {
        item.quantity = quantity
        item.price = item.product.price * quantity
        state.cart.total = state.cart.items.reduce((total, item) => total + item.price, 0)
      }
    },

    CLEAR_CART(state) {
      state.cart.items = []
      state.cart.total = 0
    }
  },

  actions: {
    async changeLanguage({ commit }, locale) {
      commit('SET_LOCALE', locale)
      // In a real app, we might load language files dynamically
    },

    async loadCart({ commit, dispatch }) {
      try {
        // In a real app, this would fetch from the API
        // For now, we'll initialize an empty cart
        const cart = {
          items: [],
          total: 0
        }
        commit('SET_CART', cart)
        dispatch('loadCartCount')
      } catch (error) {
        console.error('Error loading cart:', error)
      }
    },

    async loadCartCount({ commit }) {
      try {
        // API call to get cart item count
        const response = await axios.get(`${API_BASE_URL}/cart/count`)
        commit('SET_CART_COUNT', response.data.count)
      } catch (error) {
        console.error('Error loading cart count:', error)
        commit('SET_CART_COUNT', 0)
      }
    },

    async addToCart({ commit, dispatch }, item) {
      try {
        // API call to add item to cart
        const response = await axios.post(`${API_BASE_URL}/cart/add`, {
          product_id: item.product.id,
          quantity: item.quantity
        })

        if (response.data.cart_item) {
          commit('ADD_TO_CART', response.data.cart_item)
          dispatch('loadCartCount')
        }
      } catch (error) {
        console.error('Error adding to cart:', error)
        throw error
      }
    },

    async removeFromCart({ commit, dispatch }, productId) {
      try {
        // API call to remove item from cart
        await axios.post(`${API_BASE_URL}/cart/remove`, {
          product_id: productId
        })

        commit('REMOVE_FROM_CART', productId)
        dispatch('loadCartCount')
      } catch (error) {
        console.error('Error removing from cart:', error)
        throw error
      }
    },

    async updateCartItem({ commit, dispatch }, { productId, quantity }) {
      try {
        // API call to update cart item
        await axios.post(`${API_BASE_URL}/cart/update`, {
          product_id: productId,
          quantity: quantity
        })

        commit('UPDATE_CART_ITEM', { productId, quantity })
      } catch (error) {
        console.error('Error updating cart item:', error)
        throw error
      }
    },

    async clearCart({ commit, dispatch }) {
      try {
        // API call to clear cart
        await axios.delete(`${API_BASE_URL}/cart/clear`)

        commit('CLEAR_CART')
        dispatch('loadCartCount')
      } catch (error) {
        console.error('Error clearing cart:', error)
        throw error
      }
    }
  }
})