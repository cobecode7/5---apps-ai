from django.urls import path
from . import views

urlpatterns = [
    # Orders
    path('orders/', views.OrderListView.as_view(), name='order-list'),
    path('orders/<uuid:pk>/', views.OrderDetailView.as_view(), name='order-detail'),
    path('orders/<uuid:pk>/update-status/', views.update_order_status, name='update-order-status'),
    
    # Cart
    path('cart/', views.CartView.as_view(), name='cart-detail'),
    path('cart/add/', views.add_to_cart, name='add-to-cart'),
    path('cart/remove/<uuid:item_id>/', views.remove_from_cart, name='remove-from-cart'),
    path('cart/checkout/', views.create_order_from_cart, name='checkout'),
    path('cart/summary/', views.user_cart_summary, name='cart-summary'),
]