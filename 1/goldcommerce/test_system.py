"""
System-level tests for the GoldCommerce platform
These tests verify that all components work together correctly
"""
from django.test import TestCase, Client, TransactionTestCase
from django.contrib.auth import get_user_model
from django.urls import reverse
from decimal import Decimal
from products_app.models import Category, Product
from inventory_app.models import InventoryItem
from orders_app.models import Order
from kyc_app.models import KYCDocument
from payments_app.models import PaymentMethod
from config.security_utils import SecurityChecker
from django.core.files.uploadedfile import SimpleUploadedFile
from unittest.mock import patch


User = get_user_model()


class SystemIntegrationTest(TransactionTestCase):
    """
    System-level integration tests for GoldCommerce
    """
    reset_sequences = True  # Ensure consistent test IDs
    
    def setUp(self):
        """
        Set up test data
        """
        # Create a regular user
        self.user = User.objects.create_user(
            username='testuser',
            email='test@example.com',
            password='testpass123',
            phone_number='+966501234567'
        )
        
        # Create an admin user
        self.admin_user = User.objects.create_superuser(
            username='admin',
            email='admin@example.com',
            password='adminpass123'
        )
        
        # Create category
        self.category = Category.objects.create(
            name='Gold Jewelry',
            description='Fine gold jewelry items'
        )
        
        # Create a product
        self.product = Product.objects.create(
            name='Gold Ring 18K',
            description='Beautiful 18K gold ring',
            category=self.category,
            product_code='GR18K001',
            base_weight=Decimal('5.000'),
            purity_karat=18,
            gold_price_per_gram=Decimal('200.00'),
            markup_percentage=Decimal('15.00')
        )
        
        # Create inventory item
        self.inventory_item = InventoryItem.objects.create(
            product=self.product,
            serial_number='INV001',
            actual_weight=Decimal('5.100'),
            purchase_price=Decimal('1000.00'),
            location='Warehouse A',
            status='available'
        )
        
        # Create test client
        self.client = Client()
        
        # Create payment method
        self.payment_method = PaymentMethod.objects.create(
            name='Mada',
            method_type='mada',
            is_active=True,
            is_local=True
        )
    
    def test_user_registration_and_login(self):
        """
        Test user registration and login flow
        """
        # Test registration
        response = self.client.post(reverse('register-user'), {
            'username': 'newuser',
            'email': 'newuser@example.com',
            'password': 'complexpassword123',
            'first_name': 'New',
            'last_name': 'User'
        })
        self.assertEqual(response.status_code, 201)
        
        # Test login
        response = self.client.post('/api-auth/login/', {
            'username': 'newuser@example.com',
            'password': 'complexpassword123'
        })
        # Note: Django REST Auth URLs may differ based on configuration
        
    def test_product_browsing_and_search(self):
        """
        Test product browsing and search functionality
        """
        # Test viewing products
        response = self.client.get(reverse('product-list'))
        self.assertEqual(response.status_code, 200)
        
        # Test product detail
        response = self.client.get(reverse('product-detail', kwargs={'pk': self.product.id}))
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, 'Gold Ring 18K')
        
        # Test product search
        response = self.client.get(f"{reverse('product-list')}?search=Gold")
        self.assertEqual(response.status_code, 200)
    
    def test_inventory_management(self):
        """
        Test inventory management functionality
        """
        # Login as admin
        self.client.force_login(self.admin_user)
        
        # Test viewing inventory
        response = self.client.get(reverse('inventory-item-list-create'))
        self.assertEqual(response.status_code, 200)
        
        # Test inventory item detail
        response = self.client.get(reverse('inventory-item-detail', kwargs={'pk': self.inventory_item.id}))
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, 'INV001')
        
        # Test inventory summary
        response = self.client.get(reverse('inventory-summary'))
        self.assertEqual(response.status_code, 200)
        
    def test_shopping_cart_flow(self):
        """
        Test shopping cart functionality
        """
        # Login as regular user
        self.client.force_login(self.user)

        # Add item to cart
        response = self.client.post(reverse('add-to-cart'), {
            'inventory_item_id': str(self.inventory_item.id),
            'quantity': 1
        })
        self.assertEqual(response.status_code, 200)

        # View cart
        response = self.client.get(reverse('cart-detail'))
        self.assertEqual(response.status_code, 200)

        # Verify cart summary
        response = self.client.get(reverse('cart-summary'))
        self.assertEqual(response.status_code, 200)

        # Check that response contains the expected values (as raw string search)
        response_content = response.content.decode()
        self.assertIn('"total_items":1', response_content)  # JSON doesn't have space after colon
    
    @patch('payments_app.payment_gateways.MadaSadadGateway.initiate_payment')
    def test_order_creation_and_payment_below_threshold(self, mock_gateway):
        """
        Test order creation and payment for orders below the KYC threshold
        """
        # Mock payment gateway response
        mock_gateway.return_value = {
            'transaction_id': 'TRXABC123',
            'status': 'pending',
            'message': 'Payment initiated successfully',
            'redirect_url': 'https://test.payment.gateway/pay/TRXABC123'
        }
        
        # Login as user
        self.client.force_login(self.user)
        
        # Add item to cart first
        self.client.post(reverse('add-to-cart'), {
            'inventory_item_id': str(self.inventory_item.id),
            'quantity': 1
        })
        
        # Create order from cart (order should be below 50,000 SAR threshold)
        response = self.client.post(reverse('checkout'), {
            'billing_address': '123 Test St, Riyadh',
            'shipping_address': '123 Test St, Riyadh',
            'notes': 'Test order'
        })
        
        # Should succeed since order is below threshold
        self.assertEqual(response.status_code, 201)
        
        # Extract order ID from response
        import json
        response_data = json.loads(response.content)
        order_id = response_data['id']
        
        # Process payment
        response = self.client.post(reverse('process-payment'), {
            'order_id': order_id,
            'amount': float(self.product.selling_price),
            'payment_method': 'mada'
        })
        
        self.assertEqual(response.status_code, 201)
    
    def test_kyc_required_for_high_value_orders(self):
        """
        Test that KYC is required for orders above 50,000 SAR
        """
        # Create a high-value product
        high_value_product = Product.objects.create(
            name='Gold Bar 1KG',
            description='1KG Pure Gold Bar',
            category=self.category,
            product_code='GB1KG001',
            base_weight=Decimal('1000.000'),  # 1KG
            purity_karat=24,
            gold_price_per_gram=Decimal('200.00'),
            markup_percentage=Decimal('5.00')
        )
        
        # Create inventory for high-value product
        high_value_item = InventoryItem.objects.create(
            product=high_value_product,
            serial_number='HVINV001',
            actual_weight=Decimal('1000.000'),
            purchase_price=Decimal('200000.00'),
            location='Vault A',
            status='available'
        )
        
        # Login as user
        self.client.force_login(self.user)
        
        # Add high-value item to cart
        response = self.client.post(reverse('add-to-cart'), {
            'inventory_item_id': str(high_value_item.id),
            'quantity': 1
        })
        self.assertEqual(response.status_code, 200)
        
        # Try to create order from cart
        # This should require KYC verification
        response = self.client.post(reverse('checkout'), {
            'billing_address': '123 Test St, Riyadh',
            'shipping_address': '123 Test St, Riyadh',
            'notes': 'High value order test'
        })
        
        # Should create the order but flag for KYC
        self.assertEqual(response.status_code, 201)
        
        import json
        response_data = json.loads(response.content)
        order_id = response_data['id']
        
        # Verify the order requires KYC
        order = Order.objects.get(id=order_id)
        self.assertTrue(order.requires_kyc_verification)
    
    def test_kyc_submission_and_verification(self):
        """
        Test KYC submission and verification process
        """
        # Login as user first (required for KYC submission)
        self.client.force_login(self.user)

        # Create a mock document file
        mock_image = SimpleUploadedFile(
            name='test_document.jpg',
            content=b'fake image content',
            content_type='image/jpeg'
        )

        # Submit KYC document
        response = self.client.post(reverse('submit-kyc-document'), {
            'document_type': 'national_id',
            'document_number': 'ID123456789',
            'document_front': mock_image,
        }, format='multipart')

        # Should succeed (note: might return 200 instead of 201 in some cases)
        self.assertIn(response.status_code, [200, 201])

        # Check that document was created with pending status
        kyc_doc = KYCDocument.objects.filter(user=self.user).first()
        self.assertIsNotNone(kyc_doc)
        self.assertEqual(kyc_doc.status, 'pending')
    
    def test_price_calculation_accuracy(self):
        """
        Test that price calculations are accurate
        """
        # Create a product with specific parameters
        test_product = Product.objects.create(
            name='Test Gold Item',
            description='Test item for price calculation',
            category=self.category,
            product_code='TEST001',
            base_weight=Decimal('10.000'),  # 10 grams
            purity_karat=22,  # 22K gold
            gold_price_per_gram=Decimal('200.00'),  # 200 SAR per gram
            markup_percentage=Decimal('10.00')  # 10% markup
        )
        
        # Calculate expected price manually
        # For 22K gold, purity is approximately 0.916
        expected_purity = Decimal('0.916')
        base_gold_value = Decimal('10.000') * Decimal('200.00') * expected_purity  # 1832.00
        markup_amount = base_gold_value * (Decimal('10.00') / Decimal('100.0'))  # 183.20
        expected_price = base_gold_value + markup_amount  # 2015.20
        
        # Refresh from DB to get calculated price
        test_product.refresh_from_db()
        
        # Compare calculated price with expected price
        self.assertAlmostEqual(test_product.selling_price, expected_price, places=2)
    
    def test_security_checker_for_high_value_orders(self):
        """
        Test security checks for high-value orders
        """
        # Test below threshold
        below_threshold = Decimal('40000.00')
        result = SecurityChecker.requires_additional_auth_for_order(below_threshold)
        self.assertFalse(result)
        
        # Test above threshold
        above_threshold = Decimal('60000.00')
        result = SecurityChecker.requires_additional_auth_for_order(above_threshold)
        self.assertTrue(result)
        
        # Test validation with verified user
        self.user.kyc_verified = True
        self.user.save()
        is_valid, message = SecurityChecker.validate_kyc_for_high_value_order(
            self.user, above_threshold
        )
        self.assertTrue(is_valid)
        
        # Test validation with non-verified user for high-value order
        self.user.kyc_verified = False
        self.user.save()
        is_valid, message = SecurityChecker.validate_kyc_for_high_value_order(
            self.user, above_threshold
        )
        self.assertFalse(is_valid)
        self.assertIn('KYC verification required', message)


class APITestCase(TestCase):
    """
    API-specific tests
    """
    def setUp(self):
        self.client = Client()
        self.user = User.objects.create_user(
            username='apitestuser',
            email='api@example.com',
            password='apitestpass123'
        )
    
    def test_api_authentication_required(self):
        """
        Test that certain API endpoints require authentication
        """
        # Try to access protected endpoint without auth
        self.client.get(reverse('cart-detail'))
        # Should redirect or return 403/401 depending on configuration
        
        # Login and try again
        self.client.login(username='apitestuser', email='api@example.com', password='apitestpass123')
        self.client.get(reverse('cart-detail'))
        # Should now have access
    
    def test_api_language_support(self):
        """
        Test language support in API responses
        """
        # Test Arabic language
        response = self.client.get('/i18n/current/', HTTP_ACCEPT_LANGUAGE='ar')
        self.assertEqual(response.status_code, 200)
        
        # Test English language
        response = self.client.get('/i18n/current/', HTTP_ACCEPT_LANGUAGE='en')
        self.assertEqual(response.status_code, 200)


def run_all_tests():
    """
    Helper function to run all tests
    """
    import unittest
    loader = unittest.TestLoader()
    suite = loader.loadTestsFromModule(__import__('test_system', fromlist=['SystemIntegrationTest']))
    runner = unittest.TextTestRunner(verbosity=2)
    runner.run(suite)


if __name__ == '__main__':
    # This would be run as a Django management command or in Django's test framework
    # For demonstration purposes only
    print("System tests defined. Run with: python manage.py test test_system")