import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import { createStore } from 'vuex'
import App from './App.vue'
import HomeView from './components/HomeView.vue'
import ProductListView from './components/ProductListView.vue'
import ProductDetailView from './components/ProductDetailView.vue'
import CartView from './components/CartView.vue'
import CheckoutView from './components/CheckoutView.vue'
import LoginView from './components/LoginView.vue'
import RegisterView from './components/RegisterView.vue'
import ProfileView from './components/ProfileView.vue'
import OrderHistoryView from './components/OrderHistoryView.vue'
import KYCView from './components/KYCView.vue'
// Admin components
import AdminDashboard from './components/admin/AdminDashboard.vue'
import AdminProducts from './components/admin/AdminProducts.vue'
import AdminOrders from './components/admin/AdminOrders.vue'
import AdminUsers from './components/admin/AdminUsers.vue'
import AdminKYC from './components/admin/AdminKYC.vue'
import AdminInventory from './components/admin/AdminInventory.vue'

// Import Tailwind CSS
import './assets/css/main.css'

// Create router
const routes = [
  { path: '/', component: HomeView },
  { path: '/products', component: ProductListView },
  { path: '/product/:id', component: ProductDetailView, props: true },
  { path: '/cart', component: CartView },
  { path: '/checkout', component: CheckoutView },
  { path: '/login', component: LoginView },
  { path: '/register', component: RegisterView },
  { path: '/profile', component: ProfileView },
  { path: '/orders', component: OrderHistoryView },
  { path: '/kyc/:orderId', component: KYCView, props: true },
  // Admin routes
  { path: '/admin', component: AdminDashboard, meta: { requiresAuth: true, requiresAdmin: true } },
  { path: '/admin/products', component: AdminProducts, meta: { requiresAuth: true, requiresAdmin: true } },
  { path: '/admin/orders', component: AdminOrders, meta: { requiresAuth: true, requiresAdmin: true } },
  { path: '/admin/users', component: AdminUsers, meta: { requiresAuth: true, requiresAdmin: true } },
  { path: '/admin/kyc', component: AdminKYC, meta: { requiresAuth: true, requiresAdmin: true } },
  { path: '/admin/inventory', component: AdminInventory, meta: { requiresAuth: true, requiresAdmin: true } },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

// Router guard for authentication
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')
  const user = store.state.user

  if (to.meta.requiresAuth && !token) {
    // If route requires auth and no token, redirect to login
    next('/login')
  } else if (to.meta.requiresAdmin && user?.role !== 'admin') {
    // If route requires admin and user is not admin, redirect to home
    next('/')
  } else {
    next()
  }
})

// Create store
const store = createStore({
  state: {
    user: null,
    cart: [],
    products: [],
    language: 'en', // Default language
  },
  mutations: {
    SET_USER(state, user) {
      state.user = user
    },
    ADD_TO_CART(state, product) {
      const existingItem = state.cart.find(item => item.id === product.id)
      if (existingItem) {
        existingItem.quantity += 1
      } else {
        state.cart.push({ ...product, quantity: 1 })
      }
    },
    REMOVE_FROM_CART(state, productId) {
      state.cart = state.cart.filter(item => item.id !== productId)
    },
    UPDATE_CART_QUANTITY(state, { productId, quantity }) {
      const item = state.cart.find(item => item.id === productId)
      if (item) {
        item.quantity = quantity
        if (item.quantity <= 0) {
          state.cart = state.cart.filter(item => item.id !== productId)
        }
      }
    },
    SET_LANGUAGE(state, language) {
      state.language = language
    },
    SET_PRODUCTS(state, products) {
      state.products = products
    },
  },
  actions: {
    addToCart({ commit }, product) {
      commit('ADD_TO_CART', product)
    },
    removeFromCart({ commit }, productId) {
      commit('REMOVE_FROM_CART', productId)
    },
    updateCartQuantity({ commit }, payload) {
      commit('UPDATE_CART_QUANTITY', payload)
    },
    setLanguage({ commit }, language) {
      commit('SET_LANGUAGE', language)
    },
    setProducts({ commit }, products) {
      commit('SET_PRODUCTS', products)
    },
  },
  getters: {
    cartTotal: (state) => {
      return state.cart.reduce((total, item) => {
        return total + (item.price * item.quantity)
      }, 0)
    },
    cartItemCount: (state) => {
      return state.cart.reduce((count, item) => count + item.quantity, 0)
    }
  }
})

// Create app
createApp(App)
  .use(router)
  .use(store)
  .mount('#app')