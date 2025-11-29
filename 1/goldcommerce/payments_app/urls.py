from django.urls import path
from . import views

urlpatterns = [
    # Payments
    path('payments/', views.PaymentListView.as_view(), name='payment-list'),
    path('payments/<uuid:pk>/', views.PaymentDetailView.as_view(), name='payment-detail'),
    path('payments/process/', views.process_payment, name='process-payment'),
    path('payments/<uuid:payment_id>/complete/', views.complete_payment, name='complete-payment'),
    path('payments/initiate/', views.initiate_payment, name='initiate-payment'),
    path('payments/order/<uuid:order_id>/status/', views.order_payment_status, name='order-payment-status'),

    # Payment Methods
    path('payment-methods/', views.PaymentMethodListView.as_view(), name='payment-method-list'),
]