<template>
  <div class="bg-white">
    <div class="max-w-2xl mx-auto px-4 sm:px-6 lg:max-w-7xl lg:px-8 pt-8 pb-16">
      <h1 class="text-3xl font-bold tracking-tight text-gray-900">KYC Verification</h1>

      <div class="mt-10 bg-white shadow sm:rounded-lg sm:overflow-hidden">
        <div class="px-4 py-5 sm:px-6">
          <h3 class="text-lg leading-6 font-medium text-gray-900">Complete Your Verification</h3>
          <p class="mt-1 max-w-2xl text-sm text-gray-500">
            To process orders above 50,000 SAR, we need to verify your identity.
          </p>
        </div>
        <div class="border-t border-gray-200 px-4 py-5 sm:px-6">
          <form @submit.prevent="submitKYC">
            <div class="space-y-6">
              <div>
                <label for="document_type" class="block text-sm font-medium text-gray-700">Document Type</label>
                <select 
                  id="document_type" 
                  name="document_type" 
                  v-model="documentType"
                  class="mt-1 block w-full bg-white border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                >
                  <option value="national_id">National ID</option>
                  <option value="passport">Passport</option>
                  <option value="driving_license">Driving License</option>
                  <option value="residence_visa">Residence Visa</option>
                </select>
              </div>

              <div>
                <label for="document_number" class="block text-sm font-medium text-gray-700">Document Number</label>
                <input 
                  type="text" 
                  name="document_number" 
                  id="document_number" 
                  v-model="documentNumber"
                  required
                  class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                >
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700">Document Front</label>
                <div class="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
                  <div class="space-y-1 text-center">
                    <svg class="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
                      <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                    <div class="flex text-sm text-gray-600">
                      <label for="document_front" class="relative cursor-pointer bg-white rounded-md font-medium text-indigo-600 hover:text-indigo-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-indigo-500">
                        <span>Upload a file</span>
                        <input 
                          id="document_front" 
                          name="document_front" 
                          type="file" 
                          @change="onDocumentFrontChange" 
                          required
                          class="sr-only"
                        >
                      </label>
                      <p class="pl-1">or drag and drop</p>
                    </div>
                    <p class="text-xs text-gray-500">
                      PNG, JPG, PDF up to 10MB
                    </p>
                    <div v-if="documentFrontName" class="text-sm text-gray-500">
                      Selected: {{ documentFrontName }}
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700">Document Back (Optional)</label>
                <div class="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
                  <div class="space-y-1 text-center">
                    <svg class="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
                      <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                    <div class="flex text-sm text-gray-600">
                      <label for="document_back" class="relative cursor-pointer bg-white rounded-md font-medium text-indigo-600 hover:text-indigo-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-indigo-500">
                        <span>Upload a file</span>
                        <input 
                          id="document_back" 
                          name="document_back" 
                          type="file" 
                          @change="onDocumentBackChange" 
                          class="sr-only"
                        >
                      </label>
                      <p class="pl-1">or drag and drop</p>
                    </div>
                    <p class="text-xs text-gray-500">
                      PNG, JPG, PDF up to 10MB
                    </p>
                    <div v-if="documentBackName" class="text-sm text-gray-500">
                      Selected: {{ documentBackName }}
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <button 
                  type="submit"
                  :disabled="loading"
                  class="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-75"
                >
                  <div v-if="loading" class="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white mr-2"></div>
                  Submit for Verification
                </button>
              </div>

              <div v-if="successMessage" class="bg-green-50 border-l-4 border-green-400 p-4">
                <div class="flex">
                  <div class="flex-shrink-0">
                    <svg class="h-5 w-5 text-green-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                      <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
                    </svg>
                  </div>
                  <div class="ml-3">
                    <p class="text-sm font-medium text-green-800">
                      {{ successMessage }}
                    </p>
                  </div>
                </div>
              </div>

              <div v-if="errorMessage" class="bg-red-50 border-l-4 border-red-400 p-4">
                <div class="flex">
                  <div class="flex-shrink-0">
                    <svg class="h-5 w-5 text-red-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                      <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd" />
                    </svg>
                  </div>
                  <div class="ml-3">
                    <p class="text-sm text-red-700">
                      {{ errorMessage }}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>

      <div class="mt-8 bg-white shadow sm:rounded-lg sm:overflow-hidden">
        <div class="px-4 py-5 sm:px-6">
          <h3 class="text-lg leading-6 font-medium text-gray-900">Verification Status</h3>
        </div>
        <div class="border-t border-gray-200">
          <ul class="divide-y divide-gray-200">
            <li v-for="doc in documents" :key="doc.id" class="px-4 py-4 sm:px-6">
              <div class="flex items-center justify-between">
                <p class="text-sm font-medium text-indigo-600 truncate">
                  {{ getDocumentTypeLabel(doc.document_type) }}
                </p>
                <div class="ml-2 flex flex-shrink-0">
                  <p :class="[
                    'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
                    getDocumentStatusClass(doc.status)
                  ]">
                    {{ doc.status }}
                  </p>
                </div>
              </div>
              <div class="mt-2 flex items-center text-sm text-gray-500">
                <p class="truncate">
                  Document #: {{ doc.document_number }}
                </p>
                <p class="ml-4">
                  Submitted: {{ new Date(doc.created_at).toLocaleDateString() }}
                </p>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue'
import { kycAPI } from '../services/api'

export default {
  name: 'KYCVerificationView',
  setup() {
    const documentType = ref('national_id')
    const documentNumber = ref('')
    const documentFront = ref(null)
    const documentBack = ref(null)
    const documentFrontName = ref('')
    const documentBackName = ref('')
    const loading = ref(false)
    const successMessage = ref('')
    const errorMessage = ref('')
    const documents = ref([])
    
    const onDocumentFrontChange = (event) => {
      documentFront.value = event.target.files[0]
      documentFrontName.value = event.target.files[0]?.name || ''
    }
    
    const onDocumentBackChange = (event) => {
      documentBack.value = event.target.files[0]
      documentBackName.value = event.target.files[0]?.name || ''
    }
    
    const fetchKYCDocuments = async () => {
      try {
        const response = await kycAPI.getKYCDocuments()
        documents.value = response.data.results || []
      } catch (err) {
        console.error('Error fetching KYC documents:', err)
      }
    }
    
    const submitKYC = async () => {
      if (!documentFront.value) {
        errorMessage.value = 'Please upload the front of your document'
        return
      }
      
      loading.value = true
      errorMessage.value = ''
      successMessage.value = ''
      
      try {
        const formData = new FormData()
        formData.append('document_type', documentType.value)
        formData.append('document_number', documentNumber.value)
        formData.append('document_front', documentFront.value)
        
        if (documentBack.value) {
          formData.append('document_back', documentBack.value)
        }
        
        await kycAPI.submitKYCDocument(formData)
        successMessage.value = 'KYC document submitted successfully. Our team will review it shortly.'
        
        // Reset form
        documentType.value = 'national_id'
        documentNumber.value = ''
        documentFront.value = null
        documentBack.value = null
        documentFrontName.value = ''
        documentBackName.value = ''
        
        // Refresh document list
        await fetchKYCDocuments()
      } catch (err) {
        console.error('Error submitting KYC:', err)
        errorMessage.value = err.response?.data?.message || 'Failed to submit KYC document. Please try again.'
      } finally {
        loading.value = false
      }
    }
    
    const getDocumentTypeLabel = (type) => {
      const labels = {
        national_id: 'National ID',
        passport: 'Passport',
        driving_license: 'Driving License',
        residence_visa: 'Residence Visa'
      }
      return labels[type] || type
    }
    
    const getDocumentStatusClass = (status) => {
      const statusClasses = {
        pending: 'bg-yellow-100 text-yellow-800',
        approved: 'bg-green-100 text-green-800',
        rejected: 'bg-red-100 text-red-800'
      }
      return statusClasses[status] || 'bg-gray-100 text-gray-800'
    }
    
    onMounted(async () => {
      await fetchKYCDocuments()
    })
    
    return {
      documentType,
      documentNumber,
      documentFront,
      documentBack,
      documentFrontName,
      documentBackName,
      loading,
      successMessage,
      errorMessage,
      documents,
      onDocumentFrontChange,
      onDocumentBackChange,
      submitKYC,
      getDocumentTypeLabel,
      getDocumentStatusClass
    }
  }
}
</script>