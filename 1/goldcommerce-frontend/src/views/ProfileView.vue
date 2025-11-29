<template>
  <div class="bg-white">
    <div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div class="md:grid md:grid-cols-3 md:gap-6">
        <div class="md:col-span-1">
          <div class="px-4 sm:px-0">
            <h3 class="text-lg font-medium leading-6 text-gray-900">Profile Information</h3>
            <p class="mt-1 text-sm text-gray-600">
              Manage your personal information and account settings.
            </p>
          </div>
        </div>
        <div class="mt-5 md:mt-0 md:col-span-2">
          <form @submit.prevent="updateProfile">
            <div class="shadow-sm focus-within:ring-1 focus-within:ring-indigo-500 focus-within:border-indigo-500 border border-gray-300 rounded-md">
              <div class="px-4 py-5 sm:p-6">
                <div class="grid grid-cols-6 gap-6">
                  <div class="col-span-6 sm:col-span-3">
                    <label for="first_name" class="block text-sm font-medium text-gray-700">First name</label>
                    <input 
                      type="text" 
                      name="first_name" 
                      id="first_name" 
                      v-model="formData.first_name"
                      class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    >
                  </div>

                  <div class="col-span-6 sm:col-span-3">
                    <label for="last_name" class="block text-sm font-medium text-gray-700">Last name</label>
                    <input 
                      type="text" 
                      name="last_name" 
                      id="last_name" 
                      v-model="formData.last_name"
                      class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    >
                  </div>

                  <div class="col-span-6 sm:col-span-4">
                    <label for="email" class="block text-sm font-medium text-gray-700">Email address</label>
                    <input 
                      type="email" 
                      name="email" 
                      id="email" 
                      v-model="formData.email"
                      disabled
                      class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm bg-gray-100"
                    >
                  </div>

                  <div class="col-span-6">
                    <label for="phone_number" class="block text-sm font-medium text-gray-700">Phone number</label>
                    <input 
                      type="tel" 
                      name="phone_number" 
                      id="phone_number" 
                      v-model="formData.phone_number"
                      class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    >
                  </div>

                  <div class="col-span-6">
                    <label for="nationality" class="block text-sm font-medium text-gray-700">Nationality</label>
                    <input 
                      type="text" 
                      name="nationality" 
                      id="nationality" 
                      v-model="formData.nationality"
                      class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    >
                  </div>

                  <div class="col-span-6">
                    <label for="date_of_birth" class="block text-sm font-medium text-gray-700">Date of birth</label>
                    <input 
                      type="date" 
                      name="date_of_birth" 
                      id="date_of_birth" 
                      v-model="formData.date_of_birth"
                      class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    >
                  </div>
                </div>
              </div>
              <div class="px-4 py-3 bg-gray-50 text-right sm:px-6">
                <button 
                  type="submit"
                  :disabled="loading"
                  class="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-75"
                >
                  <div v-if="loading" class="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white mr-2"></div>
                  Save
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>

      <div class="hidden sm:block" aria-hidden="true">
        <div class="py-5">
          <div class="border-t border-gray-200"></div>
        </div>
      </div>

      <div class="mt-10 sm:mt-0">
        <div class="md:grid md:grid-cols-3 md:gap-6">
          <div class="md:col-span-1">
            <div class="px-4 sm:px-0">
              <h3 class="text-lg font-medium leading-6 text-gray-900">KYC Status</h3>
              <p class="mt-1 text-sm text-gray-600">
                Your verification status for high-value transactions.
              </p>
            </div>
          </div>
          <div class="mt-5 md:mt-0 md:col-span-2">
            <div class="overflow-hidden shadow sm:rounded-md">
              <div class="px-4 py-5 bg-white sm:p-6">
                <div class="flex items-center">
                  <div :class="[
                    'flex-shrink-0 h-5 w-5 rounded-full mr-2',
                    userProfile.kyc_verified ? 'bg-green-400' : 'bg-yellow-400'
                  ]"></div>
                  <span :class="[
                    userProfile.kyc_verified ? 'text-green-800' : 'text-yellow-800',
                    'inline-flex items-center px-3 py-0.5 rounded-full text-sm font-medium'
                  ]">
                    {{ userProfile.kyc_verified ? 'Verified' : 'Pending Verification' }}
                  </span>
                </div>
                
                <div class="mt-4" v-if="!userProfile.kyc_verified">
                  <p class="text-sm text-gray-600 mb-4">
                    Orders above 50,000 SAR require KYC verification. Complete your verification to enable high-value transactions.
                  </p>
                  <router-link 
                    to="/kyc-verification" 
                    class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                  >
                    Complete KYC Verification
                  </router-link>
                </div>
                
                <div class="mt-4" v-else>
                  <p class="text-sm text-gray-600">
                    Your KYC verification is complete. You can now make high-value transactions.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="hidden sm:block" aria-hidden="true">
        <div class="py-5">
          <div class="border-t border-gray-200"></div>
        </div>
      </div>

      <div class="mt-10 sm:mt-0">
        <div class="md:grid md:grid-cols-3 md:gap-6">
          <div class="md:col-span-1">
            <div class="px-4 sm:px-0">
              <h3 class="text-lg font-medium leading-6 text-gray-900">Recent Orders</h3>
              <p class="mt-1 text-sm text-gray-600">
                Your recent orders and their status.
              </p>
            </div>
          </div>
          <div class="mt-5 md:mt-0 md:col-span-2">
            <div class="overflow-hidden shadow sm:rounded-md">
              <ul class="divide-y divide-gray-200">
                <li v-for="order in recentOrders" :key="order.id">
                  <div class="px-4 py-4 sm:px-6">
                    <div class="flex items-center justify-between">
                      <p class="text-sm font-medium text-indigo-600 truncate">
                        Order #{{ order.order_number }}
                      </p>
                      <div class="ml-2 flex flex-shrink-0">
                        <p :class="[
                          'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
                          getOrderStatusClass(order.status)
                        ]">
                          {{ order.status }}
                        </p>
                      </div>
                    </div>
                    <div class="mt-2 sm:flex sm:justify-between">
                      <div class="sm:flex">
                        <p class="flex items-center text-sm text-gray-500">
                          {{ formatPrice(order.total_amount) }}
                        </p>
                        <p class="mt-2 flex items-center text-sm text-gray-500 sm:mt-0 sm:ml-6">
                          <svg class="flex-shrink-0 mr-1.5 h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                            <path fill-rule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clip-rule="evenodd" />
                          </svg>
                          {{ new Date(order.created_at).toLocaleDateString() }}
                        </p>
                      </div>
                      <div class="mt-2 flex items-center text-sm text-gray-500 sm:mt-0">
                        <router-link :to="`/order/${order.id}`" class="font-medium text-indigo-600 hover:text-indigo-500">
                          View order
                          <span aria-hidden="true"> &rarr;</span>
                        </router-link>
                      </div>
                    </div>
                  </div>
                </li>
              </ul>
              <div class="bg-gray-50 px-4 py-4 sm:px-6">
                <router-link to="/orders" class="w-full flex justify-center items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
                  View all orders
                </router-link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue'
import { authAPI, ordersAPI } from '../services/api'

export default {
  name: 'ProfileView',
  setup() {
    const userProfile = ref({})
    const formData = ref({
      first_name: '',
      last_name: '',
      email: '',
      phone_number: '',
      nationality: '',
      date_of_birth: null
    })
    const recentOrders = ref([])
    const loading = ref(false)
    
    const fetchProfile = async () => {
      try {
        const response = await authAPI.getProfile()
        userProfile.value = response.data
        // Populate form data with user profile
        formData.value = {
          first_name: response.data.first_name || '',
          last_name: response.data.last_name || '',
          email: response.data.email || '',
          phone_number: response.data.phone_number || '',
          nationality: response.data.nationality || '',
          date_of_birth: response.data.date_of_birth || null
        }
      } catch (err) {
        console.error('Error fetching profile:', err)
      }
    }
    
    const fetchOrders = async () => {
      try {
        const response = await ordersAPI.getOrders()
        // Get only the 5 most recent orders
        recentOrders.value = response.data.results ? response.data.results.slice(0, 5) : []
      } catch (err) {
        console.error('Error fetching orders:', err)
      }
    }
    
    const updateProfile = async () => {
      loading.value = true
      try {
        await authAPI.updateProfile(formData.value)
        // Refresh profile data after update
        await fetchProfile()
      } catch (err) {
        console.error('Error updating profile:', err)
        alert('Failed to update profile. Please try again.')
      } finally {
        loading.value = false
      }
    }
    
    const getOrderStatusClass = (status) => {
      const statusClasses = {
        pending: 'bg-yellow-100 text-yellow-800',
        confirmed: 'bg-blue-100 text-blue-800',
        processing: 'bg-indigo-100 text-indigo-800',
        shipped: 'bg-purple-100 text-purple-800',
        delivered: 'bg-green-100 text-green-800',
        cancelled: 'bg-red-100 text-red-800'
      }
      return statusClasses[status] || 'bg-gray-100 text-gray-800'
    }
    
    const formatPrice = (price) => {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'SAR',
      }).format(price)
    }
    
    onMounted(async () => {
      await fetchProfile()
      await fetchOrders()
    })
    
    return {
      userProfile,
      formData,
      recentOrders,
      loading,
      updateProfile,
      getOrderStatusClass,
      formatPrice
    }
  }
}
</script>