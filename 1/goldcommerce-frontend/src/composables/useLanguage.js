import { ref, computed } from 'vue'

// Define translations
const translations = {
  en: {
    home: 'Home',
    products: 'Products',
    cart: 'Cart',
    profile: 'Profile',
    login: 'Sign in',
    register: 'Sign up',
    logout: 'Sign out',
    checkout: 'Checkout',
    kycVerification: 'KYC Verification',
    shoppingCart: 'Shopping Cart',
    yourCartIsEmpty: 'Your cart is empty',
    continueShopping: 'Continue Shopping',
    orderSummary: 'Order Summary',
    subtotal: 'Subtotal',
    shipping: 'Shipping',
    tax: 'Tax',
    total: 'Total',
    removeFromCart: 'Remove',
    quantity: 'Qty',
    addToCart: 'Add to cart',
    filters: 'Filters',
    categories: 'Categories',
    karat: 'Karat',
    searchProducts: 'Search products...',
    email: 'Email address',
    password: 'Password',
    confirmPassword: 'Confirm Password',
    rememberMe: 'Remember me',
    forgotPassword: 'Forgot your password?',
    signIn: 'Sign in',
    signUp: 'Sign up',
    username: 'Username',
    firstName: 'First Name',
    lastName: 'Last Name',
    alreadyHaveAccount: 'Already have an account?',
    dontHaveAccount: 'Don\'t have an account?',
    profileInformation: 'Profile Information',
    firstNameLabel: 'First name',
    lastNameLabel: 'Last name',
    emailLabel: 'Email address',
    phoneNumber: 'Phone number',
    nationality: 'Nationality',
    dateOfBirth: 'Date of birth',
    save: 'Save',
    kycStatus: 'KYC Status',
    kycVerified: 'Verified',
    kycPending: 'Pending Verification',
    completeKYC: 'Complete KYC Verification',
    highValueOrders: 'Orders above 50,000 SAR require KYC verification.',
    recentOrders: 'Recent Orders',
    viewAllOrders: 'View all orders',
    viewOrder: 'View order',
    orderNumber: 'Order #',
    shippingAddress: 'Shipping address',
    billingAddress: 'Billing address',
    sameAsShipping: 'Same as shipping address',
    address: 'Address',
    address2: 'Address 2 (optional)',
    city: 'City',
    postalCode: 'Postal code',
    placeOrder: 'Place Order',
    completeYourVerification: 'Complete Your Verification',
    documentType: 'Document Type',
    documentNumber: 'Document Number',
    documentFront: 'Document Front',
    documentBack: 'Document Back (Optional)',
    uploadFile: 'Upload a file',
    orDragDrop: 'or drag and drop',
    fileRequirements: 'PNG, JPG, PDF up to 10MB',
    submitForVerification: 'Submit for Verification',
    verificationStatus: 'Verification Status',
    document: 'Document',
    status: 'Status',
    submitted: 'Submitted',
    nationalId: 'National ID',
    passport: 'Passport',
    drivingLicense: 'Driving License',
    residenceVisa: 'Residence Visa',
    allRightsReserved: 'All rights reserved'
  },
  ar: {
    home: 'الرئيسية',
    products: 'المنتجات',
    cart: 'السلة',
    profile: 'الملف الشخصي',
    login: 'تسجيل الدخول',
    register: 'إنشاء حساب',
    logout: 'تسجيل الخروج',
    checkout: 'الدفع',
    kycVerification: 'التحقق من الهوية',
    shoppingCart: 'سلة التسوق',
    yourCartIsEmpty: 'سلة التسوق فارغة',
    continueShopping: 'متابعة التسوق',
    orderSummary: 'ملخص الطلب',
    subtotal: 'المجموع الفرعي',
    shipping: 'الشحن',
    tax: 'الضريبة',
    total: 'الإجمالي',
    removeFromCart: 'إزالة',
    quantity: 'الكمية',
    addToCart: 'أضف إلى السلة',
    filters: 'التصنيفات',
    categories: 'الفئات',
    karat: 'العيار',
    searchProducts: 'البحث عن منتجات...',
    email: 'البريد الإلكتروني',
    password: 'كلمة المرور',
    confirmPassword: 'تأكيد كلمة المرور',
    rememberMe: 'تذكرني',
    forgotPassword: 'نسيت كلمة المرور؟',
    signIn: 'تسجيل الدخول',
    signUp: 'إنشاء حساب',
    username: 'اسم المستخدم',
    firstName: 'الاسم الأول',
    lastName: 'اسم العائلة',
    alreadyHaveAccount: 'لديك حساب؟',
    dontHaveAccount: 'لا تملك حساب؟',
    profileInformation: 'معلومات الملف الشخصي',
    firstNameLabel: 'الاسم الأول',
    lastNameLabel: 'اسم العائلة',
    emailLabel: 'البريد الإلكتروني',
    phoneNumber: 'رقم الهاتف',
    nationality: 'الجنسية',
    dateOfBirth: 'تاريخ الميلاد',
    save: 'حفظ',
    kycStatus: 'حالة التحقق',
    kycVerified: 'تم التحقق',
    kycPending: 'بانتظار التحقق',
    completeKYC: 'إكمال التحقق من الهوية',
    highValueOrders: 'تتطلب الطلبات التي تزيد عن 50,000 ريال التحقق من الهوية.',
    recentOrders: 'أحدث الطلبات',
    viewAllOrders: 'عرض جميع الطلبات',
    viewOrder: 'عرض الطلب',
    orderNumber: 'رقم الطلب #',
    shippingAddress: 'عنوان الشحن',
    billingAddress: 'عنوان الفوترة',
    sameAsShipping: 'نفس عنوان الشحن',
    address: 'العنوان',
    address2: 'العنوان 2 (اختياري)',
    city: 'المدينة',
    postalCode: 'الرمز البريدي',
    placeOrder: 'تقديم الطلب',
    completeYourVerification: 'أكمل التحقق من هويتك',
    documentType: 'نوع الوثيقة',
    documentNumber: 'رقم الوثيقة',
    documentFront: 'الجهة الأمامية',
    documentBack: 'الجهة الخلفية (اختياري)',
    uploadFile: 'رفع ملف',
    orDragDrop: 'أو اسحب وأفلت',
    fileRequirements: 'PNG، JPG، PDF بحجم أقصاه 10 ميغابايت',
    submitForVerification: 'تقديم للتحقق',
    verificationStatus: 'حالة التحقق',
    document: 'الوثيقة',
    status: 'الحالة',
    submitted: 'تم التقديم',
    nationalId: 'الهوية الوطنية',
    passport: 'جواز السفر',
    drivingLicense: 'رخصة القيادة',
    residenceVisa: 'تأشيرة الإقامة',
    allRightsReserved: 'جميع الحقوق محفوظة'
  }
}

// Current language (default to English)
const currentLanguage = ref('en')

// Function to switch language
const switchLanguage = (lang) => {
  if (lang === 'ar' || lang === 'en') {
    currentLanguage.value = lang
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    localStorage.setItem('preferred_language', lang)
  }
}

// Get translation for a key
const t = (key) => {
  const translation = translations[currentLanguage.value][key]
  return translation || key
}

// Initialize language from localStorage or browser preference
const initLanguage = () => {
  const savedLang = localStorage.getItem('preferred_language')
  const browserLang = navigator.language.startsWith('ar') ? 'ar' : 'en'
  
  const lang = savedLang || browserLang
  switchLanguage(lang)
}

// Computed property to get current translations
const currentTranslations = computed(() => translations[currentLanguage.value])

export default function useLanguage() {
  return {
    currentLanguage,
    switchLanguage,
    t,
    currentTranslations,
    initLanguage
  }
}