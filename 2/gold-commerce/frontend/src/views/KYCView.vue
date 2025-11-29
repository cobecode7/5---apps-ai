<!-- src/views/KYCView.vue -->
<template>
  <div class="kyc-page">
    <div class="container mx-auto py-8">
      <h1 class="text-3xl font-bold text-center mb-8">{{ $t('kyc.title') }}</h1>
      <p class="text-center text-gray-600 mb-10">{{ $t('kyc.subtitle') }}</p>
      
      <div class="max-w-2xl mx-auto bg-white p-8 rounded-lg shadow-md">
        <form @submit.prevent="submitKYC">
          <div class="mb-6">
            <label class="block text-gray-700 font-bold mb-2" :for="idNumber">
              {{ $t('kyc.id_number') }}
            </label>
            <input
              v-model="formData.idNumber"
              class="w-full px-3 py-2 border border-gray-300 rounded-md"
              :placeholder="$t('kyc.id_number')"
              type="text"
              required
            >
          </div>
          
          <div class="mb-6">
            <label class="block text-gray-700 font-bold mb-2" :for="idType">
              {{ $t('kyc.id_type') }}
            </label>
            <select
              v-model="formData.idType"
              class="w-full px-3 py-2 border border-gray-300 rounded-md"
              required
            >
              <option value="national_id">{{ $t('kyc.id_type_national') }}</option>
              <option value="passport">{{ $t('kyc.id_type_passport') }}</option>
            </select>
          </div>
          
          <div class="mb-6">
            <label class="block text-gray-700 font-bold mb-2">
              {{ $t('kyc.upload_id') }}
            </label>
            <div class="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
              <input 
                type="file" 
                ref="idImageInput" 
                @change="onIdImageChange" 
                accept="image/*" 
                class="hidden" 
              >
              <button 
                type="button" 
                @click="$refs.idImageInput.click()" 
                class="bg-gray-200 hover:bg-gray-300 text-gray-800 py-2 px-4 rounded"
              >
                {{ $t('kyc.upload_id') }}
              </button>
              
              <div v-if="previewIdImage" class="mt-4">
                <img :src="previewIdImage" alt="ID Preview" class="max-w-xs mx-auto">
              </div>
            </div>
          </div>
          
          <div class="mb-6">
            <label class="block text-gray-700 font-bold mb-2">
              {{ $t('kyc.upload_selfie') }}
            </label>
            <div class="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
              <input 
                type="file" 
                ref="selfieInput" 
                @change="onSelfieChange" 
                accept="image/*" 
                class="hidden" 
              >
              <button 
                type="button" 
                @click="$refs.selfieInput.click()" 
                class="bg-gray-200 hover:bg-gray-300 text-gray-800 py-2 px-4 rounded"
              >
                {{ $t('kyc.upload_selfie') }}
              </button>
              
              <div v-if="previewSelfie" class="mt-4">
                <img :src="previewSelfie" alt="Selfie Preview" class="max-w-xs mx-auto">
              </div>
            </div>
          </div>
          
          <div class="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded">
            <p class="text-yellow-700">{{ $t('kyc.instructions') }}</p>
          </div>
          
          <div class="flex items-center justify-between">
            <button
              type="submit"
              class="w-full bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-3 px-4 rounded focus:outline-none focus:shadow-outline"
              :disabled="!isFormValid"
            >
              {{ $t('kyc.submit') }}
            </button>
          </div>
        </form>
        
        <!-- Status display if user has submitted KYC -->
        <div v-if="kycStatus" class="mt-8 p-4 rounded border text-center" :class="statusClass">
          <h3 class="font-bold text-lg">{{ statusTitle }}</h3>
          <p>{{ statusMessage }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { useStore } from 'vuex'

export default {
  name: 'KYCView',
  setup() {
    const store = useStore()
    
    const formData = ref({
      idNumber: '',
      idType: 'national_id',
    })
    
    const idImageFile = ref(null)
    const selfieFile = ref(null)
    const previewIdImage = ref(null)
    const previewSelfie = ref(null)
    const kycStatus = ref(null)
    
    const isFormValid = computed(() => {
      return formData.value.idNumber && 
             formData.value.idType && 
             idImageFile.value && 
             selfieFile.value
    })
    
    const statusClass = computed(() => {
      if (!kycStatus.value) return ''
      
      switch (kycStatus.value.status) {
        case 'approved':
          return 'bg-green-50 border-green-200 text-green-700'
        case 'rejected':
          return 'bg-red-50 border-red-200 text-red-700'
        case 'pending':
        default:
          return 'bg-yellow-50 border-yellow-200 text-yellow-700'
      }
    })
    
    const statusTitle = computed(() => {
      if (!kycStatus.value) return ''
      
      switch (kycStatus.value.status) {
        case 'approved': return store.getters.currentLocale === 'ar' ? 'تمت الموافقة على التحقق' : 'Verification Approved'
        case 'rejected': return store.getters.currentLocale === 'ar' ? 'تم رفض التحقق' : 'Verification Rejected'
        case 'pending': default: return store.getters.currentLocale === 'ar' ? 'التحقق معلق' : 'Verification Pending'
      }
    })
    
    const statusMessage = computed(() => {
      if (!kycStatus.value) return ''
      
      switch (kycStatus.value.status) {
        case 'approved': 
          return store.getters.currentLocale === 'ar' 
            ? 'تم التحقق من هويتك بنجاح. يمكنك الآن إجراء مشتريات بقيمة عالية.' 
            : 'Your identity has been verified successfully. You can now make high-value purchases.'
        case 'rejected': 
          return store.getters.currentLocale === 'ar' 
            ? `تم رفض التحقق. السبب: ${kycStatus.value.notes || 'غير محدد'}` 
            : `Verification was rejected. Reason: ${kycStatus.value.notes || 'Not specified'}`
        case 'pending': default: 
          return store.getters.currentLocale === 'ar' 
            ? 'طلب التحقق قيد المراجعة. سيتم إخطارك عند اكتمال العملية.' 
            : 'Verification request is under review. You will be notified when completed.'
      }
    })
    
    const onIdImageChange = (event) => {
      const file = event.target.files[0]
      if (file) {
        idImageFile.value = file
        previewIdImage.value = URL.createObjectURL(file)
      }
    }
    
    const onSelfieChange = (event) => {
      const file = event.target.files[0]
      if (file) {
        selfieFile.value = file
        previewSelfie.value = URL.createObjectURL(file)
      }
    }
    
    const submitKYC = async () => {
      if (!isFormValid.value) return
      
      // Create FormData object to send files and other data
      const kycData = new FormData()
      kycData.append('id_number', formData.value.idNumber)
      kycData.append('id_type', formData.value.idType)
      kycData.append('id_image', idImageFile.value)
      kycData.append('selfie', selfieFile.value)
      
      try {
        // In a real implementation, we would call the API
        // For this example, we'll simulate the API call
        console.log('Submitting KYC data:', {
          idNumber: formData.value.idNumber,
          idType: formData.value.idType,
          idImage: idImageFile.value.name,
          selfie: selfieFile.value.name
        })
        
        // Simulate API call
        // const response = await api.post('/kyc/verify', kycData, {
        //   headers: {
        //     'Content-Type': 'multipart/form-data'
        //   }
        // })
        
        // For demo purposes, we'll just show a success message
        alert(store.getters.currentLocale === 'ar' ? 'تم إرسال معلومات التحقق بنجاح' : 'KYC information submitted successfully')
      } catch (error) {
        console.error('Error submitting KYC:', error)
        alert(store.getters.currentLocale === 'ar' ? 'حدث خطأ أثناء إرسال معلومات التحقق' : 'Error submitting KYC information')
      }
    }
    
    onMounted(async () => {
      // In a real implementation, we would fetch the user's current KYC status
      // For demo, we'll simulate a status
      // const response = await api.get('/kyc/status')
      // kycStatus.value = response.data
    })
    
    return {
      formData,
      previewIdImage,
      previewSelfie,
      kycStatus,
      isFormValid,
      statusClass,
      statusTitle,
      statusMessage,
      onIdImageChange,
      onSelfieChange,
      submitKYC
    }
  }
}
</script>