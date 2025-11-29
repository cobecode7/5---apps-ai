<template>
  <div class="bg-white">
    <div class="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
      <div class="px-4 py-6 sm:px-0">
        <div class="flex justify-between items-center">
          <h1 class="text-2xl font-bold text-gray-800">KYC Requests</h1>
        </div>

        <!-- KYC Requests table -->
        <div class="mt-6 flex flex-col">
          <div class="-my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
            <div class="py-2 align-middle inline-block min-w-full sm:px-6 lg:px-8">
              <div class="shadow overflow-hidden border-b border-gray-200 sm:rounded-lg">
                <table class="min-w-full divide-y divide-gray-200">
                  <thead class="bg-gray-50">
                    <tr>
                      <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Order ID
                      </th>
                      <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        User
                      </th>
                      <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Order Total
                      </th>
                      <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Submitted
                      </th>
                      <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody class="bg-white divide-y divide-gray-200">
                    <tr v-for="request in kycRequests" :key="request.id">
                      <td class="px-6 py-4 whitespace-nowrap">
                        <div class="text-sm font-medium text-gray-900">#{{ request.orderId }}</div>
                      </td>
                      <td class="px-6 py-4 whitespace-nowrap">
                        <div class="text-sm text-gray-900">{{ request.userEmail }}</div>
                      </td>
                      <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {{ formatPrice(request.orderTotal) }} SAR
                      </td>
                      <td class="px-6 py-4 whitespace-nowrap text-sm">
                        <span 
                          :class="{
                            'px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800': request.status === 'submitted',
                            'px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800': request.status === 'verified',
                            'px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800': request.status === 'rejected'
                          }"
                        >
                          {{ request.status }}
                        </span>
                      </td>
                      <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {{ formatDate(request.submittedAt) }}
                      </td>
                      <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button
                          v-if="request.status === 'submitted'"
                          @click="openViewDocumentsModal(request)"
                          class="text-indigo-600 hover:text-indigo-900 mr-3"
                        >
                          View Docs
                        </button>
                        <button
                          v-if="request.status === 'submitted'"
                          @click="verifyKYC(request.id)"
                          class="text-green-600 hover:text-green-900 mr-3"
                        >
                          Verify
                        </button>
                        <button
                          v-if="request.status === 'submitted'"
                          @click="openRejectModal(request.id)"
                          class="text-red-600 hover:text-red-900"
                        >
                          Reject
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- View Documents Modal -->
    <div v-if="showDocumentsModal" class="fixed z-10 inset-0 overflow-y-auto">
      <div class="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div class="fixed inset-0 transition-opacity" aria-hidden="true">
          <div class="absolute inset-0 bg-gray-500 opacity-75"></div>
        </div>

        <span class="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

        <div class="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-4xl sm:w-full sm:p-6">
          <div>
            <div class="mt-3 sm:mt-5">
              <h3 class="text-lg leading-6 font-medium text-gray-900 text-center">
                KYC Documents for Order #{{ selectedRequest.orderId }}
              </h3>
              <div class="mt-4 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div v-for="doc in selectedRequest.documents" :key="doc.type" class="border rounded-lg p-4">
                  <h4 class="text-lg font-medium text-gray-900 mb-2">{{ doc.type.replace('_', ' ') }}</h4>
                  <img :src="doc.url || 'https://placehold.co/300x200'" :alt="doc.type" class="w-full h-48 object-contain rounded-md" />
                  <div class="mt-2 flex items-center">
                    <span :class="{
                      'text-green-600': doc.verified,
                      'text-yellow-600': !doc.verified
                    }" class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium">
                      {{ doc.verified ? 'Verified' : 'Pending' }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="mt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
            <button
              @click="verifyKYC(selectedRequest.id)"
              class="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-green-600 text-base font-medium text-white hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 sm:col-start-2 sm:text-sm"
            >
              Verify All
            </button>
            <button
              type="button"
              @click="showDocumentsModal = false"
              class="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 sm:mt-0 sm:col-start-1 sm:text-sm"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Reject KYC Modal -->
    <div v-if="showRejectModal" class="fixed z-10 inset-0 overflow-y-auto">
      <div class="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div class="fixed inset-0 transition-opacity" aria-hidden="true">
          <div class="absolute inset-0 bg-gray-500 opacity-75"></div>
        </div>

        <span class="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

        <div class="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full sm:p-6">
          <div>
            <div class="mt-3 sm:mt-5">
              <h3 class="text-lg leading-6 font-medium text-gray-900 text-center">
                Reject KYC Request
              </h3>
              <div class="mt-4">
                <label for="rejection-reason" class="block text-sm font-medium text-gray-700">Rejection Reason</label>
                <div class="mt-1">
                  <textarea 
                    id="rejection-reason" 
                    name="rejection-reason" 
                    rows="4" 
                    v-model="rejectionReason"
                    class="form-input"
                  ></textarea>
                </div>
              </div>
            </div>
          </div>
          <div class="mt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
            <button
              @click="rejectKYC"
              class="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:col-start-2 sm:text-sm"
            >
              Reject Request
            </button>
            <button
              type="button"
              @click="showRejectModal = false"
              class="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 sm:mt-0 sm:col-start-1 sm:text-sm"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'AdminKYC',
  data() {
    return {
      kycRequests: [
        {
          id: 1,
          orderId: 1001,
          userEmail: 'user@example.com',
          orderTotal: 65000,
          status: 'submitted',
          submittedAt: new Date('2023-08-15'),
          documents: [
            {
              type: 'id_front',
              url: 'https://placehold.co/300x200?text=ID+Front',
              verified: false
            },
            {
              type: 'id_back',
              url: 'https://placehold.co/300x200?text=ID+Back',
              verified: false
            },
            {
              type: 'utility_bill',
              url: 'https://placehold.co/300x200?text=Utility+Bill',
              verified: false
            },
            {
              type: 'selfie',
              url: 'https://placehold.co/300x200?text=Selfie+with+ID',
              verified: false
            }
          ]
        },
        {
          id: 2,
          orderId: 1002,
          userEmail: 'anotheruser@example.com',
          orderTotal: 78000,
          status: 'verified',
          submittedAt: new Date('2023-08-10'),
          documents: []
        },
        {
          id: 3,
          orderId: 1003,
          userEmail: 'thirduser@example.com',
          orderTotal: 52000,
          status: 'rejected',
          submittedAt: new Date('2023-08-05'),
          documents: []
        }
      ],
      showDocumentsModal: false,
      showRejectModal: false,
      selectedRequest: null,
      rejectionReason: '',
      currentRejectingId: null
    }
  },
  methods: {
    formatPrice(price) {
      return new Intl.NumberFormat('en-SA', {
        style: 'currency',
        currency: 'SAR'
      }).format(price);
    },
    formatDate(date) {
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    },
    openViewDocumentsModal(request) {
      this.selectedRequest = request;
      this.showDocumentsModal = true;
    },
    verifyKYC(requestId) {
      const request = this.kycRequests.find(r => r.id === requestId);
      if (request) {
        request.status = 'verified';
        
        // Mark all documents as verified
        request.documents.forEach(doc => doc.verified = true);
        
        this.showDocumentsModal = false;
        
        // Show confirmation
        alert(`KYC request #${requestId} has been verified successfully.`);
      }
    },
    openRejectModal(requestId) {
      this.currentRejectingId = requestId;
      this.showRejectModal = true;
      this.rejectionReason = '';
    },
    rejectKYC() {
      const request = this.kycRequests.find(r => r.id === this.currentRejectingId);
      if (request) {
        request.status = 'rejected';
        request.rejectionReason = this.rejectionReason;
        
        this.showRejectModal = false;
        
        // Show confirmation
        alert(`KYC request #${this.currentRejectingId} has been rejected.`);
      }
    }
  }
}
</script>