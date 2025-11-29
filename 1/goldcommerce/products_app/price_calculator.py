from decimal import Decimal

from .models import Product


class PriceCalculatorService:
    """
    Service class for automatic price calculation based on gold weight, purity, and market prices
    """
    
    @staticmethod
    def calculate_gold_value(weight, gold_price_per_gram, purity):
        """
        Calculate the base gold value of a product
        """
        return weight * gold_price_per_gram * purity
    
    @staticmethod
    def calculate_selling_price(weight, gold_price_per_gram, purity, markup_percentage):
        """
        Calculate the final selling price with markup
        """
        base_gold_value = PriceCalculatorService.calculate_gold_value(
            weight, gold_price_per_gram, purity
        )
        markup_amount = base_gold_value * (markup_percentage / Decimal('100.0'))
        return base_gold_value + markup_amount
    
    @staticmethod
    def update_product_prices(product_id, new_gold_price_per_gram=None, new_markup_percentage=None):
        """
        Update the price of a specific product based on new gold price or markup
        """
        try:
            product = Product.objects.get(id=product_id)
            
            # Update gold price if provided
            if new_gold_price_per_gram is not None:
                product.gold_price_per_gram = new_gold_price_per_gram
            
            # Update markup if provided
            if new_markup_percentage is not None:
                product.markup_percentage = new_markup_percentage
            
            # Recalculate selling price
            base_cost = product.base_weight * product.gold_price_per_gram * product.calculated_purity
            markup_amount = base_cost * (product.markup_percentage / Decimal('100.0'))
            product.selling_price = base_cost + markup_amount
            
            product.save()
            return product
        except Product.DoesNotExist:
            raise ValueError(f"Product with ID {product_id} does not exist")
    
    @staticmethod
    def calculate_item_value(inventory_item):
        """
        Calculate the value of a specific inventory item using its actual weight
        """
        return (
            inventory_item.actual_weight * 
            inventory_item.product.gold_price_per_gram * 
            inventory_item.product.calculated_purity
        )
    
    @staticmethod
    def bulk_update_gold_prices(new_gold_price_per_gram, category_id=None):
        """
        Update gold price for all products or products in a specific category
        """
        if category_id:
            products = Product.objects.filter(category_id=category_id, is_active=True)
        else:
            products = Product.objects.filter(is_active=True)
        
        updated_products = []
        for product in products:
            base_cost = product.base_weight * new_gold_price_per_gram * product.calculated_purity
            markup_amount = base_cost * (product.markup_percentage / Decimal('100.0'))
            product.gold_price_per_gram = new_gold_price_per_gram
            product.selling_price = base_cost + markup_amount
            product.save()
            updated_products.append(product)
        
        return updated_products
    
    @staticmethod
    def get_premium_percentage(current_price, base_gold_value):
        """
        Calculate the premium percentage added to the base gold value
        """
        if base_gold_value <= 0:
            return Decimal('0.00')
        return ((current_price - base_gold_value) / base_gold_value) * 100