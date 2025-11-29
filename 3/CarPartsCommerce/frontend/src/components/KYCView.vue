<template>
  <div class="max-w-2xl mx-auto pt-16 pb-24 px-4 sm:px-6 lg:max-w-7xl lg:pt-32 lg:px-8">
    <h1 class="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">KYC Verification Required</h1>
    
    <div class="mt-12 bg-white shadow overflow-hidden sm:rounded-lg">
      <div class="px-4 py-5 sm:px-6">
        <h2 class="text-lg leading-6 font-medium text-gray-900">Additional Verification Required</h2>
        <p class="mt-1 max-w-2xl text-sm text-gray-500">
          Your order exceeds the 50,000 SAR threshold, requiring additional verification.
        </p>
      </div>
      <div class="border-t border-gray-200 px-4 py-5 sm:p-0">
        <dl class="sm:divide-y sm:divide-gray-200">
          <div class="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
            <dt class="text-sm font-medium text-gray-500">Order ID</dt>
            <dd class="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{{ orderId }}</dd>
          </div>
          <div class="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
            <dt class="text-sm font-medium text-gray-500">Order Total</dt>
            <dd class="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{{ formatPrice(orderTotal) }} SAR</dd>
          </div>
          <div class="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
            <dt class="text-sm font-medium text-gray-500">Required Documents</dt>
            <dd class="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
              <ul class="border border-gray-200 rounded-md divide-y divide-gray-200">
                <li class="flex items-center justify-between py-3 px-4">
                  <div class="flex items-center">
                    <svg class="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                      <path fill-rule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clip-rule="evenodd" />
                    </svg>
                    <div class="ml-2 text-sm">
                      <p class="font-medium text-gray-900">National ID (Front)</p>
                      <p class="text-gray-500">Clear photo of front side</p>
                    </div>
                  </div>
                  <div class="flex-shrink-0">
                    <button 
                      @click="selectFile('id_front')" 
                      class="bg-white rounded-md font-medium text-primary-600 hover:text-primary-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                    >
                      Upload
                    </button>
                    <input 
                      type="file" 
                      ref="id_front" 
                      @change="onFileSelected($event, 'id_front')" 
                      class="hidden" 
                      accept="image/*"
                    />
                  </div>
                </li>
                <li class="flex items-center justify-between py-3 px-4">
                  <div class="flex items-center">
                    <svg class="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                      <path fill-rule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clip-rule="evenodd" />
                    </svg>
                    <div class="ml-2 text-sm">
                      <p class="font-medium text-gray-900">National ID (Back)</p>
                      <p class="text-gray-500">Clear photo of back side</p>
                    </div>
                  </div>
                  <div class="flex-shrink-0">
                    <button 
                      @click="selectFile('id_back')" 
                      class="bg-white rounded-md font-medium text-primary-600 hover:text-primary-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                    >
                      Upload
                    </button>
                    <input 
                      type="file" 
                      ref="id_back" 
                      @change="onFileSelected($event, 'id_back')" 
                      class="hidden" 
                      accept="image/*"
                    />
                  </div>
                </li>
                <li class="flex items-center justify-between py-3 px-4">
                  <div class="flex items-center">
                    <svg class="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                      <path fill-rule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clip-rule="evenodd" />
                    </svg>
                    <div class="ml-2 text-sm">
                      <p class="font-medium text-gray-900">Recent Utility Bill</p>
                      <p class="text-gray-500">Proof of address (not older than 3 months)</p>
                    </div>
                  </div>
                  <div class="flex-shrink-0">
                    <button 
                      @click="selectFile('utility_bill')" 
                      class="bg-white rounded-md font-medium text-primary-600 hover:text-primary-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                    >
                      Upload
                    </button>
                    <input 
                      type="file" 
                      ref="utility_bill" 
                      @change="onFileSelected($event, 'utility_bill')" 
                      class="hidden" 
                      accept="image/*"
                    />
                  </div>
                </li>
                <li class="flex items-center justify-between py-3 px-4">
                  <div class="flex items-center">
                    <svg class="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                      <path fill-rule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clip-rule="evenodd" />
                    </svg>
                    <div class="ml-2 text-sm">
                      <p class="font-medium text-gray-900">Selfie with ID</p>
                      <p class="text-gray-500">Photo of you holding your ID</p>
                    </div>
                  </div>
                  <div class="flex-shrink-0">
                    <button 
                      @click="selectFile('selfie')" 
                      class="bg-white rounded-md font-medium text-primary-600 hover:text-primary-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                    >
                      Upload
                    </button>
                    <input 
                      type="file" 
                      ref="selfie" 
                      @change="onFileSelected($event, 'selfie')" 
                      class="hidden" 
                      accept="image/*"
                    />
                  </div>
                </li>
              </ul>
            </dd>
          </div>
        </dl>
      </div>
    </div>

    <div class="mt-8 flex justify-end">
      <button
        @click="submitKYC"
        :disabled="!allDocumentsUploaded"
        :class="{
          'bg-primary-600': allDocumentsUploaded,
          'bg-gray-400': !allDocumentsUploaded,
          'cursor-not-allowed': !allDocumentsUploaded
        }"
        class="ml-3 inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
      >
        Submit Documents
      </button>
    </div>

    <!-- Upload status messages -->
    <div v-if="uploadStatus" class="mt-4 p-4 rounded-md bg-blue-50">
      <div class="flex">
        <div class="flex-shrink-0">
          <svg class="h-5 w-5 text-blue-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd" />
          </svg>
        </div>
        <div class="ml-3 flex-1 md:flex md:justify-between">
          <p class="text-sm text-blue-700">{{ uploadStatus }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'KYCView',
  props: ['orderId'],
  data() {
    return {
      orderTotal: 65000, // In a real app, this would come from the backend
      documents: {
        id_front: null,
        id_back: null,
        utility_bill: null,
        selfie: null
      },
      uploadStatus: ''
    }
  },
  computed: {
    allDocumentsUploaded() {
      return Object.values(this.documents).every(doc => doc !== null);
    }
  },
  methods: {
    formatPrice(price) {
      return new Intl.NumberFormat('en-SA', {
        style: 'currency',
        currency: 'SAR'
      }).format(price);
    },
    selectFile(docType) {
      this.$refs[docType].click();
    },
    onFileSelected(event, docType) {
      const file = event.target.files[0];
      if (file) {
        this.documents[docType] = file;
        this.uploadStatus = `${docType.replace('_', ' ')} selected`;
      }
    },
    async submitKYC() {
      if (!this.allDocumentsUploaded) {
        this.uploadStatus = 'Please upload all required documents';
        return;
      }

      // In a real app, we would send the documents to the backend
      // For now, we'll simulate the upload
      this.uploadStatus = 'Submitting documents for review...';
      
      // Simulate API call
      setTimeout(() => {
        this.uploadStatus = 'Documents submitted successfully. Our team will review them within 24 hours.';
        // In a real app, we would redirect the user or update the order status
      }, 2000);
    }
  }
}
</script>