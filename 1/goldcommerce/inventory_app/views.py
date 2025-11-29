from rest_framework import generics, status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from .models import InventoryItem
from .serializers import InventoryItemSerializer, InventoryItemCreateSerializer
from .services import InventoryService


class InventoryItemListCreateView(generics.ListCreateAPIView):
    queryset = InventoryItem.objects.all()
    serializer_class = InventoryItemSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['status', 'location', 'product__name', 'product__category__name']

    def get_serializer_class(self):
        if self.request.method == 'POST':
            return InventoryItemCreateSerializer
        return InventoryItemSerializer


class InventoryItemDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = InventoryItem.objects.all()
    serializer_class = InventoryItemSerializer
    permission_classes = [permissions.IsAuthenticated]


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def inventory_summary(request):
    """
    Get a summary of the current inventory
    """
    summary = InventoryService.get_inventory_summary()
    return Response(summary)


@api_view(['PATCH'])
@permission_classes([permissions.IsAuthenticated])
def update_item_weight(request, pk):
    """
    Update the weight of a specific inventory item
    """
    try:
        new_weight = request.data.get('actual_weight')
        if new_weight is None:
            return Response(
                {'error': 'actual_weight field is required'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        item = InventoryService.update_inventory_item_weight(pk, new_weight)
        serializer = InventoryItemSerializer(item)
        return Response(serializer.data)
    except ValueError as e:
        return Response(
            {'error': str(e)}, 
            status=status.HTTP_404_NOT_FOUND
        )


@api_view(['PATCH'])
@permission_classes([permissions.IsAuthenticated])
def transfer_item_location(request, pk):
    """
    Move an inventory item to a new location
    """
    new_location = request.data.get('new_location')
    if not new_location:
        return Response(
            {'error': 'new_location field is required'}, 
            status=status.HTTP_400_BAD_REQUEST
        )
    
    result = InventoryService.transfer_item_location(pk, new_location)
    if result['success']:
        return Response(result)
    else:
        return Response(
            {'error': result['message']}, 
            status=status.HTTP_404_NOT_FOUND
        )


@api_view(['PATCH'])
@permission_classes([permissions.IsAuthenticated])
def update_item_status(request, pk):
    """
    Update the status of an inventory item
    """
    new_status = request.data.get('status')
    if not new_status:
        return Response(
            {'error': 'status field is required'}, 
            status=status.HTTP_400_BAD_REQUEST
        )
    
    result = InventoryService.set_item_status(pk, new_status)
    if result['success']:
        serializer = InventoryItemSerializer(result['item'])
        return Response({
            'message': result['message'],
            'item': serializer.data
        })
    else:
        return Response(
            {'error': result['message']}, 
            status=status.HTTP_404_NOT_FOUND
        )