from django.urls import path
from . import views

urlpatterns = [
    # Categories
    path('categories/', views.CategoryListView.as_view(), name='category-list'),
    path('categories/<uuid:pk>/', views.CategoryDetailView.as_view(), name='category-detail'),
    
    # Products
    path('products/', views.ProductListView.as_view(), name='product-list'),
    path('products/<uuid:pk>/', views.ProductDetailView.as_view(), name='product-detail'),
    path('products/<uuid:pk>/update-price/', views.update_product_price, name='update-product-price'),
    path('products/calculate-price/', views.calculate_product_price, name='calculate-product-price'),
    path('products/bulk-update-gold-prices/', views.bulk_update_gold_prices, name='bulk-update-gold-prices'),
]