from django.urls import path
from . import views

urlpatterns = [
    path('inventory/', views.InventoryItemListCreateView.as_view(), name='inventory-item-list-create'),
    path('inventory/<uuid:pk>/', views.InventoryItemDetailView.as_view(), name='inventory-item-detail'),
    path('inventory/summary/', views.inventory_summary, name='inventory-summary'),
    path('inventory/<uuid:pk>/update-weight/', views.update_item_weight, name='update-item-weight'),
    path('inventory/<uuid:pk>/transfer-location/', views.transfer_item_location, name='transfer-item-location'),
    path('inventory/<uuid:pk>/update-status/', views.update_item_status, name='update-item-status'),
]