from rest_framework import generics, status, permissions
from rest_framework.decorators import api_view
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from .models import Category, Product
from .serializers import CategorySerializer, ProductSerializer, ProductListSerializer
from .price_calculator import PriceCalculatorService
from django.db.models import Q


class CategoryListView(generics.ListCreateAPIView):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer


class CategoryDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer


class ProductListView(generics.ListCreateAPIView):
    serializer_class = ProductListSerializer
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['category', 'purity_karat', 'is_active']

    def get_permissions(self):
        # Allow any for GET requests (browsing), require auth for POST (creating)
        if self.request.method == 'GET':
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        queryset = Product.objects.filter(is_active=True)

        # Filter by search term in name or description
        search = self.request.query_params.get('search', None)
        if search is not None:
            queryset = queryset.filter(
                Q(name__icontains=search) | Q(description__icontains=search)
            )

        return queryset


class ProductDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Product.objects.all()
    serializer_class = ProductSerializer

    def get_permissions(self):
        # Allow any for GET requests (viewing), require auth for other methods
        if self.request.method == 'GET':
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]


@api_view(['POST'])
def update_product_price(request, pk):
    """
    Update the price of a specific product based on new gold price or markup
    """
    new_gold_price = request.data.get('gold_price_per_gram')
    new_markup = request.data.get('markup_percentage')
    
    if new_gold_price is None and new_markup is None:
        return Response(
            {'error': 'Either gold_price_per_gram or markup_percentage is required'}, 
            status=status.HTTP_400_BAD_REQUEST
        )
    
    try:
        product = PriceCalculatorService.update_product_prices(
            pk, 
            new_gold_price_per_gram=new_gold_price,
            new_markup_percentage=new_markup
        )
        serializer = ProductSerializer(product)
        return Response(serializer.data)
    except ValueError as e:
        return Response(
            {'error': str(e)}, 
            status=status.HTTP_404_NOT_FOUND
        )


@api_view(['POST'])
def bulk_update_gold_prices(request):
    """
    Update gold prices for all products or products in a specific category
    """
    new_gold_price = request.data.get('gold_price_per_gram')
    category_id = request.data.get('category_id', None)
    
    if new_gold_price is None:
        return Response(
            {'error': 'gold_price_per_gram is required'}, 
            status=status.HTTP_400_BAD_REQUEST
        )
    
    try:
        updated_products = PriceCalculatorService.bulk_update_gold_prices(
            new_gold_price, 
            category_id=category_id
        )
        serializer = ProductListSerializer(updated_products, many=True)
        return Response({
            'message': f'Updated prices for {len(updated_products)} products',
            'products': serializer.data
        })
    except Exception as e:
        return Response(
            {'error': str(e)}, 
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
def calculate_product_price(request):
    """
    Calculate product price without saving, for preview purposes
    """
    weight = request.query_params.get('weight')
    gold_price_per_gram = request.query_params.get('gold_price_per_gram')
    purity = request.query_params.get('purity')
    markup_percentage = request.query_params.get('markup_percentage', '10.0')
    
    if not all([weight, gold_price_per_gram, purity]):
        return Response(
            {'error': 'weight, gold_price_per_gram, and purity are required'}, 
            status=status.HTTP_400_BAD_REQUEST
        )
    
    try:
        weight = float(weight)
        gold_price_per_gram = float(gold_price_per_gram)
        purity = float(purity)
        markup_percentage = float(markup_percentage)
        
        from decimal import Decimal
        calculated_price = PriceCalculatorService.calculate_selling_price(
            Decimal(str(weight)),
            Decimal(str(gold_price_per_gram)),
            Decimal(str(purity)),
            Decimal(str(markup_percentage))
        )
        
        return Response({
            'calculated_price': float(calculated_price),
            'base_gold_value': float(weight * gold_price_per_gram * purity),
            'markup_amount': float((weight * gold_price_per_gram * purity) * (markup_percentage / 100))
        })
    except ValueError:
        return Response(
            {'error': 'Invalid input values'}, 
            status=status.HTTP_400_BAD_REQUEST
        )