from decimal import Decimal
from .models import InventoryItem
from products_app.models import Product


class InventoryService:
    """
    Service class for inventory management operations
    """
    
    @staticmethod
    def calculate_gold_value(weight, gold_price_per_gram, purity):
        """
        Calculate the gold value of an item based on weight, gold price and purity
        """
        return weight * gold_price_per_gram * purity
    
    @staticmethod
    def update_inventory_item_weight(inventory_item_id, new_weight):
        """
        Update the weight of a specific inventory item
        """
        try:
            item = InventoryItem.objects.get(id=inventory_item_id)
            item.actual_weight = new_weight
            item.save()
            return item
        except InventoryItem.DoesNotExist:
            raise ValueError(f"Inventory item with ID {inventory_item_id} does not exist")
    
    @staticmethod
    def get_inventory_summary():
        """
        Get a summary of the current inventory
        """
        total_items = InventoryItem.objects.filter(is_active=True).count()
        available_items = InventoryItem.objects.filter(
            is_active=True, 
            status='available'
        ).count()
        
        # Calculate total gold value in inventory
        total_gold_value = Decimal('0.00')
        for item in InventoryItem.objects.filter(is_active=True):
            total_gold_value += item.current_value
        
        return {
            'total_items': total_items,
            'available_items': available_items,
            'total_gold_value': total_gold_value
        }
    
    @staticmethod
    def transfer_item_location(inventory_item_id, new_location):
        """
        Move an inventory item to a new location
        """
        try:
            item = InventoryItem.objects.get(id=inventory_item_id)
            old_location = item.location
            item.location = new_location
            item.save()
            
            return {
                'success': True,
                'message': f'Item moved from {old_location} to {new_location}',
                'item': item
            }
        except InventoryItem.DoesNotExist:
            return {
                'success': False,
                'message': f'Inventory item with ID {inventory_item_id} does not exist'
            }
    
    @staticmethod
    def set_item_status(inventory_item_id, status):
        """
        Update the status of an inventory item
        """
        valid_statuses = [choice[0] for choice in InventoryItem.STATUS_CHOICES]
        
        if status not in valid_statuses:
            raise ValueError(f"Invalid status. Must be one of: {valid_statuses}")
        
        try:
            item = InventoryItem.objects.get(id=inventory_item_id)
            old_status = item.status
            item.status = status
            item.save()
            
            return {
                'success': True,
                'message': f'Item status changed from {old_status} to {status}',
                'item': item
            }
        except InventoryItem.DoesNotExist:
            return {
                'success': False,
                'message': f'Inventory item with ID {inventory_item_id} does not exist'
            }
    
    @staticmethod 
    def create_inventory_item(product_id, serial_number, actual_weight=None, 
                            purchase_price=None, location="default", status="available"):
        """
        Create a new inventory item with proper weight and karat tracking
        """
        try:
            product = Product.objects.get(id=product_id)
            
            # If actual weight is not provided, use product's base weight
            if actual_weight is None:
                actual_weight = product.base_weight
            
            # If purchase price is not provided, calculate based on gold content
            if purchase_price is None:
                purchase_price = actual_weight * product.gold_price_per_gram * product.calculated_purity
            
            inventory_item = InventoryItem.objects.create(
                product=product,
                serial_number=serial_number,
                actual_weight=actual_weight,
                purchase_price=purchase_price,
                location=location,
                status=status
            )
            
            return inventory_item
        except Product.DoesNotExist:
            raise ValueError(f"Product with ID {product_id} does not exist")