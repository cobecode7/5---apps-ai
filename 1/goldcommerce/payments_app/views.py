from rest_framework import generics, status
from rest_framework.decorators import api_view
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from .models import Payment, PaymentMethod
from .serializers import PaymentSerializer, PaymentMethodSerializer
from .payment_gateways import PaymentService
from orders_app.models import Order
from kyc_app.models import KYCVerification
from decimal import Decimal


class PaymentListView(generics.ListCreateAPIView):
    serializer_class = PaymentSerializer
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['status', 'payment_method', 'order__user']

    def get_queryset(self):
        # For admin users, return all payments
        # For regular users, return only their payments
        if self.request.user.is_staff:
            return Payment.objects.all()
        return Payment.objects.filter(order__user=self.request.user)


class PaymentDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Payment.objects.all()
    serializer_class = PaymentSerializer


class PaymentMethodListView(generics.ListAPIView):
    queryset = PaymentMethod.objects.filter(is_active=True)
    serializer_class = PaymentMethodSerializer


@api_view(['POST'])
def process_payment(request):
    """
    Process a payment for an order using the payment gateway
    """
    order_id = request.data.get('order_id')
    amount = request.data.get('amount')
    payment_method = request.data.get('payment_method')

    if not all([order_id, amount, payment_method]):
        return Response(
            {'error': 'order_id, amount, and payment_method are required'},
            status=status.HTTP_400_BAD_REQUEST
        )

    try:
        order = Order.objects.get(id=order_id, user=request.user)

        # Verify the amount matches the order total
        if Decimal(str(amount)) != order.total_amount:
            return Response(
                {'error': 'Payment amount does not match order total'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Check if order requires KYC verification
        if order.requires_kyc_verification:
            # Check if user has completed KYC verification for this order
            kyc_verification = KYCVerification.objects.filter(
                order=order,
                verification_status='approved'
            ).first()

            if not kyc_verification:
                return Response(
                    {'error': 'KYC verification required for orders above 50,000 SAR'},
                    status=status.HTTP_400_BAD_REQUEST
                )

        # Process payment through the payment service/gateway
        result = PaymentService.process_order_payment(order, payment_method)

        return Response(result, status=status.HTTP_201_CREATED)

    except Order.DoesNotExist:
        return Response(
            {'error': 'Order not found'},
            status=status.HTTP_404_NOT_FOUND
        )
    except Exception as e:
        return Response(
            {'error': str(e)},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
def complete_payment(request, payment_id):
    """
    Complete a payment using a token from the payment gateway
    """
    gateway_token = request.data.get('gateway_token')

    if not gateway_token:
        return Response(
            {'error': 'gateway_token is required'},
            status=status.HTTP_400_BAD_REQUEST
        )

    result = PaymentService.complete_payment(payment_id, gateway_token)

    if 'error' in result:
        status_code = status.HTTP_400_BAD_REQUEST if result.get('status') == 'failed' else status.HTTP_500_INTERNAL_SERVER_ERROR
        return Response(result, status=status_code)

    return Response(result, status=status.HTTP_200_OK)


@api_view(['POST'])
def initiate_payment(request):
    """
    Initiate a payment process (for integration with payment gateways)
    """
    order_id = request.data.get('order_id')
    payment_method = request.data.get('payment_method')
    
    if not order_id or not payment_method:
        return Response(
            {'error': 'order_id and payment_method are required'}, 
            status=status.HTTP_400_BAD_REQUEST
        )
    
    try:
        order = Order.objects.get(id=order_id, user=request.user)
        
        # Check if order requires KYC verification
        if order.requires_kyc_verification:
            # Check if user has completed KYC verification for this order
            kyc_verification = KYCVerification.objects.filter(
                order=order, 
                verification_status='approved'
            ).first()
            
            if not kyc_verification:
                return Response(
                    {'error': 'KYC verification required for orders above 50,000 SAR'}, 
                    status=status.HTTP_400_BAD_REQUEST
                )
        
        # In a real implementation, this would communicate with the payment gateway
        # to initiate the payment process and return necessary details
        return Response({
            'message': 'Payment initiation successful',
            'order_id': order.id,
            'amount': float(order.total_amount),
            'payment_method': payment_method,
            'status': 'pending'
        })
        
    except Order.DoesNotExist:
        return Response(
            {'error': 'Order not found'}, 
            status=status.HTTP_404_NOT_FOUND
        )


@api_view(['GET'])
def order_payment_status(request, order_id):
    """
    Get the payment status for a specific order
    """
    try:
        order = Order.objects.get(id=order_id, user=request.user)
        payments = Payment.objects.filter(order=order)
        payment_serializer = PaymentSerializer(payments, many=True)
        
        return Response({
            'order_id': order.id,
            'payment_status': order.payment_status,
            'total_amount': float(order.total_amount),
            'paid_amount': float(sum(p.payment_amount for p in payments if p.status == 'completed')),
            'payments': payment_serializer.data
        })
    except Order.DoesNotExist:
        return Response(
            {'error': 'Order not found'}, 
            status=status.HTTP_404_NOT_FOUND
        )