<template>
  <div class="bg-white">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 class="text-3xl font-bold text-gray-900 mb-8">GoldCommerce Frontend Testing</h1>
      
      <div class="grid grid-cols-1 gap-8">
        <!-- Test Section: Product API -->
        <div class="bg-gray-50 p-6 rounded-lg shadow">
          <h2 class="text-xl font-semibold text-gray-800 mb-4">Product API Test</h2>
          <div class="flex space-x-4">
            <button 
              @click="testProductsAPI" 
              class="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              Test Product Fetch
            </button>
            <button 
              @click="clearResults"
              class="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
            >
              Clear Results
            </button>
          </div>
          <div v-if="productTestResults" class="mt-4 p-4 bg-white rounded border">
            <h3 class="font-medium text-green-600">Product Test Results:</h3>
            <pre class="text-sm mt-2 overflow-x-auto">{{ JSON.stringify(productTestResults, null, 2) }}</pre>
          </div>
        </div>

        <!-- Test Section: Cart API -->
        <div class="bg-gray-50 p-6 rounded-lg shadow">
          <h2 class="text-xl font-semibold text-gray-800 mb-4">Cart API Test</h2>
          <div class="flex space-x-4">
            <button 
              @click="testCartAPI" 
              class="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              Test Cart Fetch
            </button>
          </div>
          <div v-if="cartTestResults" class="mt-4 p-4 bg-white rounded border">
            <h3 class="font-medium text-green-600">Cart Test Results:</h3>
            <pre class="text-sm mt-2 overflow-x-auto">{{ JSON.stringify(cartTestResults, null, 2) }}</pre>
          </div>
        </div>

        <!-- Test Section: User Authentication -->
        <div class="bg-gray-50 p-6 rounded-lg shadow">
          <h2 class="text-xl font-semibold text-gray-800 mb-4">User Authentication Test</h2>
          <div class="flex space-x-4">
            <button 
              @click="testProfileAPI" 
              class="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              Test Profile Fetch
            </button>
          </div>
          <div v-if="profileTestResults" class="mt-4 p-4 bg-white rounded border">
            <h3 class="font-medium text-green-600">Profile Test Results:</h3>
            <pre class="text-sm mt-2 overflow-x-auto">{{ JSON.stringify(profileTestResults, null, 2) }}</pre>
          </div>
        </div>

        <!-- Test Section: Inventory API -->
        <div class="bg-gray-50 p-6 rounded-lg shadow">
          <h2 class="text-xl font-semibold text-gray-800 mb-4">Inventory API Test</h2>
          <div class="flex space-x-4">
            <button 
              @click="testInventoryAPI" 
              class="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              Test Inventory Fetch
            </button>
          </div>
          <div v-if="inventoryTestResults" class="mt-4 p-4 bg-white rounded border">
            <h3 class="font-medium text-green-600">Inventory Test Results:</h3>
            <pre class="text-sm mt-2 overflow-x-auto">{{ JSON.stringify(inventoryTestResults, null, 2) }}</pre>
          </div>
        </div>

        <!-- Test Section: KYC API -->
        <div class="bg-gray-50 p-6 rounded-lg shadow">
          <h2 class="text-xl font-semibold text-gray-800 mb-4">KYC API Test</h2>
          <div class="flex space-x-4">
            <button 
              @click="testKYCAPI" 
              class="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              Test KYC Status
            </button>
          </div>
          <div v-if="kycTestResults" class="mt-4 p-4 bg-white rounded border">
            <h3 class="font-medium text-green-600">KYC Test Results:</h3>
            <pre class="text-sm mt-2 overflow-x-auto">{{ JSON.stringify(kycTestResults, null, 2) }}</pre>
          </div>
        </div>
      </div>

      <div class="mt-8 p-6 bg-yellow-50 border-l-4 border-yellow-400 rounded">
        <div class="flex">
          <div class="flex-shrink-0">
            <svg class="h-5 w-5 text-yellow-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />
            </svg>
          </div>
          <div class="ml-3">
            <p class="text-sm text-yellow-700">
              <strong>Important:</strong> For API tests to work properly, you need to have the backend server running at http://127.0.0.1:8000.
              Also, you need valid authentication tokens in localStorage for endpoints that require authentication.
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref } from 'vue'
import { productsAPI, cartAPI, authAPI, inventoryAPI, kycAPI } from '../services/api'

export default {
  name: 'TestView',
  setup() {
    const productTestResults = ref(null)
    const cartTestResults = ref(null)
    const profileTestResults = ref(null)
    const inventoryTestResults = ref(null)
    const kycTestResults = ref(null)
    
    const testProductsAPI = async () => {
      try {
        const response = await productsAPI.getProducts()
        productTestResults.value = {
          status: 'success',
          data: response.data,
          message: 'Successfully fetched products'
        }
      } catch (err) {
        productTestResults.value = {
          status: 'error',
          error: err.message,
          message: 'Failed to fetch products'
        }
      }
    }
    
    const testCartAPI = async () => {
      try {
        const response = await cartAPI.getCart()
        cartTestResults.value = {
          status: 'success',
          data: response.data,
          message: 'Successfully fetched cart'
        }
      } catch (err) {
        cartTestResults.value = {
          status: 'error',
          error: err.message,
          message: 'Failed to fetch cart (requires authentication)'
        }
      }
    }
    
    const testProfileAPI = async () => {
      try {
        const response = await authAPI.getProfile()
        profileTestResults.value = {
          status: 'success',
          data: response.data,
          message: 'Successfully fetched profile'
        }
      } catch (err) {
        profileTestResults.value = {
          status: 'error',
          error: err.message,
          message: 'Failed to fetch profile (requires authentication)'
        }
      }
    }
    
    const testInventoryAPI = async () => {
      try {
        const response = await inventoryAPI.getInventoryItems()
        inventoryTestResults.value = {
          status: 'success',
          data: response.data,
          message: 'Successfully fetched inventory'
        }
      } catch (err) {
        inventoryTestResults.value = {
          status: 'error',
          error: err.message,
          message: 'Failed to fetch inventory (requires admin authentication)'
        }
      }
    }
    
    const testKYCAPI = async () => {
      try {
        const response = await kycAPI.getUserKYCStatus()
        kycTestResults.value = {
          status: 'success',
          data: response.data,
          message: 'Successfully fetched KYC status'
        }
      } catch (err) {
        kycTestResults.value = {
          status: 'error',
          error: err.message,
          message: 'Failed to fetch KYC status (requires authentication)'
        }
      }
    }
    
    const clearResults = () => {
      productTestResults.value = null
      cartTestResults.value = null
      profileTestResults.value = null
      inventoryTestResults.value = null
      kycTestResults.value = null
    }
    
    return {
      productTestResults,
      cartTestResults,
      profileTestResults,
      inventoryTestResults,
      kycTestResults,
      testProductsAPI,
      testCartAPI,
      testProfileAPI,
      testInventoryAPI,
      testKYCAPI,
      clearResults
    }
  }
}
</script>