from rest_framework import serializers
from .models import InventoryItem
from products_app.models import Product
from products_app.serializers import ProductSerializer


class InventoryItemSerializer(serializers.ModelSerializer):
    product = ProductSerializer(read_only=True)
    product_id = serializers.PrimaryKeyRelatedField(
        queryset=Product.objects.all(), 
        source='product',
        write_only=True
    )
    
    class Meta:
        model = InventoryItem
        fields = '__all__'
        
    def to_representation(self, instance):
        # Include related product data in the representation
        representation = super().to_representation(instance)
        representation['product'] = ProductSerializer(instance.product).data
        return representation


class InventoryItemCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = InventoryItem
        fields = ['product', 'serial_number', 'actual_weight', 'purchase_price', 'location', 'status']