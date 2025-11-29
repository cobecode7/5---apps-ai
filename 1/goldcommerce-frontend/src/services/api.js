import axios from 'axios'

// Base API URL - adjust as needed for your backend
const API_BASE_URL = 'http://127.0.0.1:8000/api'

// Create axios instance
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    'Accept-Language': 'en' // Default to English, will be updated based on user preference
  }
})

// Add request interceptor to include token in all requests
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Add response interceptor to handle token expiration or other global responses
apiClient.interceptors.response.use(
  (response) => {
    return response
  },
  (error) => {
    if (error.response?.status === 401) {
      // Token might be expired, remove it and redirect to login
      localStorage.removeItem('token')
      // Optionally redirect to login page
    }
    return Promise.reject(error)
  }
)

// Authentication methods
export const authAPI = {
  register(userData) {
    return apiClient.post('/users/register/', userData)
  },
  
  login(credentials) {
    // Note: The actual login endpoint might be different in your Django backend
    // This is just an example - you might need to implement token authentication
    return apiClient.post('/users/login/', credentials)
  },
  
  getProfile() {
    return apiClient.get('/users/profile/detail/')
  },
  
  updateProfile(profileData) {
    return apiClient.patch('/users/profile/update/', profileData)
  }
}

// Product methods
export const productsAPI = {
  getProducts(params = {}) {
    return apiClient.get('/products/products/', params)
  },

  getProduct(id) {
    return apiClient.get(`/products/products/${id}`)
  },

  calculatePrice(data) {
    return apiClient.get('/products/products/calculate-price/', data)
  }
}

// Cart methods
export const cartAPI = {
  getCart() {
    return apiClient.get('/orders/cart/')
  },
  
  addToCart(data) {
    return apiClient.post('/orders/cart/add/', data)
  },
  
  removeFromCart(itemId) {
    return apiClient.delete(`/orders/cart/remove/${itemId}/`)
  },
  
  getCartSummary() {
    return apiClient.get('/orders/cart/summary/')
  },
  
  checkout(data) {
    return apiClient.post('/orders/cart/checkout/', data)
  }
}

// Order methods
export const ordersAPI = {
  getOrders() {
    return apiClient.get('/orders/orders/')
  },
  
  getOrder(id) {
    return apiClient.get(`/orders/orders/${id}`)
  },
  
  updateOrderStatus(id, data) {
    return apiClient.post(`/orders/orders/${id}/update-status/`, data)
  }
}

// Payment methods
export const paymentAPI = {
  getPaymentMethods() {
    return apiClient.get('/payments/payment-methods/')
  },
  
  processPayment(data) {
    return apiClient.post('/payments/process/', data)
  },
  
  initiatePayment(data) {
    return apiClient.post('/payments/initiate/', data)
  },
  
  getOrderPaymentStatus(orderId) {
    return apiClient.get(`/payments/order/${orderId}/status/`)
  }
}

// KYC methods
export const kycAPI = {
  getKYCDocuments() {
    return apiClient.get('/kyc/kyc-documents/')
  },

  submitKYCDocument(data) {
    return apiClient.post('/kyc/kyc-documents/submit/', data)
  },

  getUserKYCStatus() {
    return apiClient.get('/kyc/kyc-status/')
  },

  createKYCVerificationForOrder(data) {
    return apiClient.post('/kyc/kyc-verifications/create-for-order/', data)
  }
}

// Inventory methods
export const inventoryAPI = {
  getInventoryItems(params = {}) {
    return apiClient.get('/inventory/inventory/', params)
  },

  getInventoryItem(id) {
    return apiClient.get(`/inventory/inventory/${id}`)
  },

  createInventoryItem(data) {
    return apiClient.post('/inventory/inventory/', data)
  },

  updateInventoryItem(id, data) {
    return apiClient.put(`/inventory/inventory/${id}/`, data)
  },

  deleteInventoryItem(id) {
    return apiClient.delete(`/inventory/inventory/${id}/`)
  },

  updateItemWeight(id, data) {
    return apiClient.patch(`/inventory/inventory/${id}/update-weight/`, data)
  },

  transferItemLocation(id, data) {
    return apiClient.patch(`/inventory/inventory/${id}/transfer-location/`, data)
  },

  updateItemStatus(id, data) {
    return apiClient.patch(`/inventory/inventory/${id}/update-status/`, data)
  },

  getInventorySummary() {
    return apiClient.get('/inventory/inventory/summary/')
  }
}

export default apiClient