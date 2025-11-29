from django.urls import path
from . import views

urlpatterns = [
    # KYC Documents
    path('kyc-documents/', views.KYCDocumentListView.as_view(), name='kyc-document-list'),
    path('kyc-documents/<uuid:pk>/', views.KYCDocumentDetailView.as_view(), name='kyc-document-detail'),
    path('kyc-documents/submit/', views.submit_kyc_document, name='submit-kyc-document'),
    path('kyc-documents/<uuid:pk>/verify/', views.verify_kyc_document, name='verify-kyc-document'),
    
    # KYC Verifications
    path('kyc-verifications/', views.KYCVerificationListView.as_view(), name='kyc-verification-list'),
    path('kyc-verifications/<uuid:pk>/', views.KYCVerificationDetailView.as_view(), name='kyc-verification-detail'),
    path('kyc-verifications/create-for-order/', views.create_kyc_verification_for_order, name='create-kyc-verification-for-order'),
    
    # KYC Status
    path('kyc-status/', views.user_kyc_status, name='user-kyc-status'),
]