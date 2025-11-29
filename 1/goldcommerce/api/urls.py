from django.urls import path, include


urlpatterns = [
    path('products/', include('products_app.urls')),
    path('inventory/', include('inventory_app.urls')),
    path('orders/', include('orders_app.urls')),
    path('payments/', include('payments_app.urls')),
    path('kyc/', include('kyc_app.urls')),
    path('users/', include('users_app.urls')),
]