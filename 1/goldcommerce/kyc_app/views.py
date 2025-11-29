from rest_framework import generics, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from .models import KYCDocument, KYCVerification
from .serializers import KYCDocumentSerializer, KYCVerificationSerializer
from orders_app.models import Order
from django.contrib.auth import get_user_model
from rest_framework.permissions import IsAuthenticated
from django.utils import timezone


User = get_user_model()


class KYCDocumentListView(generics.ListCreateAPIView):
    serializer_class = KYCDocumentSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        # Users can only see their own documents, admins can see all
        if self.request.user.is_staff:
            return KYCDocument.objects.all()
        return KYCDocument.objects.filter(user=self.request.user)


class KYCDocumentDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = KYCDocument.objects.all()
    serializer_class = KYCDocumentSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        # Users can only access their own documents, admins can access all
        if self.request.user.is_staff:
            return KYCDocument.objects.all()
        return KYCDocument.objects.filter(user=self.request.user)


class KYCVerificationListView(generics.ListAPIView):
    serializer_class = KYCVerificationSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['verification_status', 'user']

    def get_queryset(self):
        # Users can only see their own verifications, admins can see all
        if self.request.user.is_staff:
            return KYCVerification.objects.all()
        return KYCVerification.objects.filter(user=self.request.user)


class KYCVerificationDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = KYCVerification.objects.all()
    serializer_class = KYCVerificationSerializer
    permission_classes = [IsAuthenticated]


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def submit_kyc_document(request):
    """
    Submit a KYC document for verification
    """
    # Handle file uploads properly
    data = request.data.copy()  # Make a mutable copy
    data['user'] = request.user.id  # Set user explicitly

    serializer = KYCDocumentSerializer(data=data)

    if serializer.is_valid():
        kyc_doc = serializer.save(user=request.user)
        return Response(KYCDocumentSerializer(kyc_doc).data, status=status.HTTP_201_CREATED)
    else:
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def verify_kyc_document(request, pk):
    """
    Admin endpoint to verify a KYC document
    """
    if not request.user.is_staff:
        return Response(
            {'error': 'Only staff can verify documents'}, 
            status=status.HTTP_403_FORBIDDEN
        )
    
    try:
        kyc_doc = KYCDocument.objects.get(pk=pk)
        kyc_doc.status = request.data.get('status', kyc_doc.status)
        kyc_doc.verified_by = request.user
        kyc_doc.verified_at = timezone.now()
        kyc_doc.notes = request.data.get('notes', kyc_doc.notes)
        kyc_doc.save()
        
        # Update user's KYC status
        if kyc_doc.status == 'approved':
            kyc_doc.user.kyc_verified = True
            kyc_doc.user.save()
        
        serializer = KYCDocumentSerializer(kyc_doc)
        return Response(serializer.data)
    except KYCDocument.DoesNotExist:
        return Response(
            {'error': 'KYC document not found'}, 
            status=status.HTTP_404_NOT_FOUND
        )


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_kyc_verification_for_order(request):
    """
    Create a KYC verification record for an order that requires verification
    """
    order_id = request.data.get('order_id')
    
    if not order_id:
        return Response(
            {'error': 'order_id is required'}, 
            status=status.HTTP_400_BAD_REQUEST
        )
    
    try:
        order = Order.objects.get(id=order_id, user=request.user)
        
        # Check if this order requires KYC verification
        if not order.requires_kyc_verification:
            return Response(
                {'error': 'KYC verification not required for this order'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Get user's approved KYC document
        kyc_document = KYCDocument.objects.filter(
            user=request.user,
            status='approved'
        ).first()
        
        if not kyc_document:
            return Response(
                {'error': 'No approved KYC document found for user'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Create KYC verification record
        kyc_verification = KYCVerification.objects.create(
            order=order,
            user=request.user,
            kyc_document=kyc_document,
            verification_required=True,
            verification_status='pending'  # Would be approved after admin review in real implementation
        )
        
        serializer = KYCVerificationSerializer(kyc_verification)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
        
    except Order.DoesNotExist:
        return Response(
            {'error': 'Order not found'}, 
            status=status.HTTP_404_NOT_FOUND
        )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def user_kyc_status(request):
    """
    Get the KYC status for the authenticated user
    """
    return Response({
        'kyc_verified': request.user.kyc_verified,
        'has_pending_documents': KYCDocument.objects.filter(
            user=request.user, 
            status='pending'
        ).exists(),
        'has_rejected_documents': KYCDocument.objects.filter(
            user=request.user, 
            status='rejected'
        ).exists()
    })