from rest_framework import generics, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from django.shortcuts import get_object_or_404
from .models import Order, OrderItem, Cart, CartItem
from .serializers import OrderSerializer, CartSerializer, CartItemSerializer
from inventory_app.models import InventoryItem
from django.contrib.auth import get_user_model
from django.db import transaction


User = get_user_model()


class OrderListView(generics.ListCreateAPIView):
    serializer_class = OrderSerializer
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['status', 'payment_status', 'user']

    def get_queryset(self):
        # For admin users, return all orders
        # For regular users, return only their orders
        if self.request.user.is_staff:
            return Order.objects.all()
        return Order.objects.filter(user=self.request.user)


class OrderDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Order.objects.all()
    serializer_class = OrderSerializer


class CartView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = CartSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        cart, created = Cart.objects.get_or_create(user=self.request.user)
        return cart

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def add_to_cart(request):
    """
    Add an item to the user's cart
    """
    inventory_item_id = request.data.get('inventory_item_id')
    quantity = request.data.get('quantity', 1)

    if not inventory_item_id:
        return Response(
            {'error': 'inventory_item_id is required'},
            status=status.HTTP_400_BAD_REQUEST
        )

    try:
        inventory_item = InventoryItem.objects.get(
            id=inventory_item_id,
            status='available'
        )
        cart, created = Cart.objects.get_or_create(user=request.user)

        # Check if item already in cart
        cart_item, created = CartItem.objects.get_or_create(
            cart=cart,
            inventory_item=inventory_item,
            defaults={'quantity': quantity}
        )

        if not created:
            cart_item.quantity += quantity
            cart_item.save()

        serializer = CartItemSerializer(cart_item)
        return Response(serializer.data)
    except InventoryItem.DoesNotExist:
        return Response(
            {'error': 'Inventory item not found or not available'},
            status=status.HTTP_404_NOT_FOUND
        )


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def remove_from_cart(request, item_id):
    """
    Remove an item from the user's cart
    """
    try:
        cart_item = CartItem.objects.get(id=item_id, cart__user=request.user)
        cart_item.delete()
        return Response({'message': 'Item removed from cart'})
    except CartItem.DoesNotExist:
        return Response(
            {'error': 'Cart item not found'},
            status=status.HTTP_404_NOT_FOUND
        )


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_order_from_cart(request):
    """
    Create an order from the items in the user's cart
    """
    try:
        cart = Cart.objects.get(user=request.user)

        if not cart.items.exists():
            return Response(
                {'error': 'Cart is empty'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Validate inventory availability
        for cart_item in cart.items.all():
            if cart_item.inventory_item.status != 'available':
                return Response(
                    {'error': f'Item {cart_item.inventory_item.product.name} is no longer available'},
                    status=status.HTTP_400_BAD_REQUEST
                )

        with transaction.atomic():
            # Create order
            order = Order.objects.create(
                user=request.user,
                billing_address=request.data.get('billing_address'),
                shipping_address=request.data.get('shipping_address'),
                notes=request.data.get('notes', ''),
                tax_amount=request.data.get('tax_amount', 0),
                shipping_cost=request.data.get('shipping_cost', 0)
            )

            # Create order items and update inventory status
            for cart_item in cart.items.all():
                OrderItem.objects.create(
                    order=order,
                    inventory_item=cart_item.inventory_item,
                    quantity=cart_item.quantity,
                    unit_price=cart_item.inventory_item.product.selling_price
                )

                # Change inventory item status to reserved
                inventory_item = cart_item.inventory_item
                inventory_item.status = 'reserved'
                inventory_item.save()

            # Clear cart
            cart.items.all().delete()

            # Check if KYC verification is required
            if order.requires_kyc_verification:
                # In a real implementation, you'd check if user has valid KYC
                # For now, we'll just note that KYC is required
                pass

            serializer = OrderSerializer(order)
            return Response(serializer.data, status=status.HTTP_201_CREATED)

    except Cart.DoesNotExist:
        return Response(
            {'error': 'Cart not found'},
            status=status.HTTP_404_NOT_FOUND
        )
    except Exception as e:
        return Response(
            {'error': str(e)},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
def update_order_status(request, pk):
    """
    Update the status of an order (for staff users)
    """
    if not request.user.is_staff:
        return Response(
            {'error': 'Only staff can update order status'}, 
            status=status.HTTP_403_FORBIDDEN
        )
    
    order = get_object_or_404(Order, pk=pk)
    new_status = request.data.get('status')
    
    if new_status not in [choice[0] for choice in Order.STATUS_CHOICES]:
        return Response(
            {'error': 'Invalid status'}, 
            status=status.HTTP_400_BAD_REQUEST
        )
    
    # Special handling for status changes that might affect inventory
    if new_status == 'cancelled' and order.status == 'reserved':
        # If order is cancelled, return inventory items to available status
        for item in order.items.all():
            inventory_item = item.inventory_item
            inventory_item.status = 'available'
            inventory_item.save()
    
    order.status = new_status
    order.save()
    
    serializer = OrderSerializer(order)
    return Response(serializer.data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def user_cart_summary(request):
    """
    Get a summary of the user's cart
    """
    cart, created = Cart.objects.get_or_create(user=request.user)
    total_items = cart.total_items
    total_amount = cart.total_amount

    return Response({
        'total_items': total_items,
        'total_amount': float(total_amount)
    })