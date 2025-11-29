from django.http import JsonResponse
from django.utils.deprecation import MiddlewareMixin
from django.urls import resolve, Resolver404
from .security_utils import SecurityChecker, AuditLogService
from decimal import Decimal


class SecurityMiddleware(MiddlewareMixin):
    """
    Middleware to handle security checks for sensitive operations
    """

    def process_view(self, request, view_func, view_args, view_kwargs):
        try:
            # Get the current URL name to determine if we need special security checks
            resolver_match = resolve(request.path_info)
            url_name = resolver_match.url_name
        except Resolver404:
            # If URL doesn't resolve, continue with the request
            return None

        # Check for high-value orders during checkout
        if url_name in ['checkout', 'process-payment']:
            if request.method == 'POST':
                # Extract order amount from request data
                amount = None
                order_id = None

                if 'amount' in request.POST:
                    amount = Decimal(request.POST['amount'])
                elif hasattr(request, 'data') and 'amount' in request.data:  # For API requests
                    amount = Decimal(request.data['amount'])
                elif 'total_amount' in request.POST:
                    amount = Decimal(request.POST['total_amount'])
                elif hasattr(request, 'data') and 'total_amount' in request.data:
                    amount = Decimal(request.data['total_amount'])
                elif hasattr(request, 'data') and 'order_id' in request.data:
                    from orders_app.models import Order
                    try:
                        order_id = request.data['order_id']
                        order = Order.objects.get(id=order_id)
                        amount = order.total_amount
                    except (Order.DoesNotExist, KeyError):
                        pass

                # If we have an amount, check if it requires additional auth
                if amount and SecurityChecker.requires_additional_auth_for_order(amount):
                    if not request.user.is_authenticated:
                        return JsonResponse({
                            'error': 'Authentication required for high-value transactions'
                        }, status=401)

                    # Validate KYC for the user
                    is_valid, message = SecurityChecker.validate_kyc_for_high_value_order(
                        request.user, amount
                    )

                    if not is_valid:
                        return JsonResponse({'error': message}, status=400)

                    # Log the high-value transaction
                    AuditLogService.log_high_value_transaction(
                        request.user,
                        order_id or 'unknown',
                        amount,
                        request.META.get('REMOTE_ADDR')
                    )

        # Continue with the request
        return None
    
    def process_request(self, request):
        # Add security headers
        request.security_headers_added = True
        return None


class HighValueOrderProtectionMiddleware:
    """
    Middleware specifically for protecting high-value orders
    """
    
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        response = self.get_response(request)
        return response

    def process_view(self, request, view_func, view_args, view_kwargs):
        # This middleware would contain additional security checks
        # for high-value transactions, possibly integrating with
        # external fraud detection systems
        pass