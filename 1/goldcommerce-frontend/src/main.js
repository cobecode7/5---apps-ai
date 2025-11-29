import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import App from './App.vue'
import './style.css'

// Import views
import HomeView from './views/HomeView.vue'
import ProductsView from './views/ProductsView.vue'
import ProductDetailView from './views/ProductDetailView.vue'
import CartView from './views/CartView.vue'
import ProfileView from './views/ProfileView.vue'
import LoginView from './views/LoginView.vue'
import RegisterView from './views/RegisterView.vue'
import CheckoutView from './views/CheckoutView.vue'
import InventoryManagementView from './views/InventoryManagementView.vue'
import KYCVerificationView from './views/KYCVerificationView.vue'
import TestView from './views/TestView.vue'

// Define routes
const routes = [
  { path: '/', component: HomeView },
  { path: '/products', component: ProductsView },
  { path: '/product/:id', component: ProductDetailView, props: true },
  { path: '/cart', component: CartView },
  { path: '/profile', component: ProfileView, meta: { requiresAuth: true } },
  { path: '/login', component: LoginView, meta: { requiresGuest: true } },
  { path: '/register', component: RegisterView, meta: { requiresGuest: true } },
  { path: '/checkout', component: CheckoutView, meta: { requiresAuth: true } },
  { path: '/inventory', component: InventoryManagementView, meta: { requiresAuth: true } },
  { path: '/kyc-verification', component: KYCVerificationView, meta: { requiresAuth: true } },
  { path: '/test', component: TestView }
]

// Create router
const router = createRouter({
  history: createWebHistory(),
  routes
})

// Navigation guards
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')
  const isLoggedIn = !!token

  // Check if route requires authentication
  if (to.meta.requiresAuth && !isLoggedIn) {
    // Redirect to login if not authenticated
    next('/login')
  }
  // Check if route requires guest (not logged in)
  else if (to.meta.requiresGuest && isLoggedIn) {
    // Redirect to home if already logged in
    next('/')
  }
  else {
    // Allow access
    next()
  }
})

// Create and mount app
createApp(App).use(router).mount('#app')