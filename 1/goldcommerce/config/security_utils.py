from django.conf import settings
from cryptography.fernet import Fernet
import base64
import logging
from decimal import Decimal


logger = logging.getLogger(__name__)


class DataEncryptionService:
    """
    Service for encrypting/decrypting sensitive data
    """
    
    def __init__(self):
        # Use the Django secret key to generate an encryption key
        # In production, use a dedicated encryption key stored in environment variables
        secret = settings.SECRET_KEY or "django-insecure-default-test-key-for-testing-only"
        # Ensure the secret is 32 bytes for Fernet
        key = base64.urlsafe_b64encode(secret.ljust(32)[:32].encode())
        self.cipher_suite = Fernet(key)
    
    def encrypt_data(self, data):
        """
        Encrypt sensitive data
        """
        try:
            encrypted_data = self.cipher_suite.encrypt(data.encode())
            return base64.urlsafe_b64encode(encrypted_data).decode()
        except Exception as e:
            logger.error(f"Encryption error: {str(e)}")
            raise
    
    def decrypt_data(self, encrypted_data):
        """
        Decrypt sensitive data
        """
        try:
            encrypted_bytes = base64.urlsafe_b64decode(encrypted_data.encode())
            decrypted_bytes = self.cipher_suite.decrypt(encrypted_bytes)
            return decrypted_bytes.decode()
        except Exception as e:
            logger.error(f"Decryption error: {str(e)}")
            raise


class SecurityChecker:
    """
    Service for checking security requirements like
    authentication for high-value orders
    """
    
    @staticmethod
    def requires_additional_auth_for_order(order_amount):
        """
        Check if an order amount requires additional authentication (above 50,000 SAR)
        """
        threshold = getattr(settings, 'HIGH_VALUE_ORDER_THRESHOLD', Decimal('50000.00'))
        return order_amount > threshold
    
    @staticmethod
    def validate_kyc_for_high_value_order(user, order_amount):
        """
        Validate if a user has proper KYC verification for a high-value order
        """
        if SecurityChecker.requires_additional_auth_for_order(order_amount):
            # Check if user has verified KYC documents
            if not user.kyc_verified:
                return False, "KYC verification required for orders above 50,000 SAR"
            
            # Additional checks can be added here
            return True, "KYC verified"
        
        return True, "Order amount below threshold"
    
    @staticmethod
    def check_user_risk_level(user):
        """
        Determine user's risk level for security purposes
        This is a simplified implementation - in a real system, 
        this would involve more complex risk assessment
        """
        # Check if user has valid KYC
        if not user.kyc_verified:
            return "HIGH"
        
        # Check for other risk factors
        # (In a real implementation, you would check for suspicious activity, etc.)
        
        return "LOW"


class AuditLogService:
    """
    Service for logging security-related events
    """
    
    @staticmethod
    def log_security_event(user, event_type, details, ip_address=None):
        """
        Log security-related events
        """
        logger.info(f"SECURITY_EVENT: User {user.id} ({user.email}) - "
                   f"Type: {event_type}, IP: {ip_address}, Details: {details}")
    
    @staticmethod
    def log_high_value_transaction(user, order_id, amount, ip_address=None):
        """
        Log high-value transactions for auditing
        """
        AuditLogService.log_security_event(
            user, 
            "HIGH_VALUE_TRANSACTION", 
            f"Order {order_id}, Amount: {amount} SAR", 
            ip_address
        )
    
    @staticmethod
    def log_kyc_verification(user, action, verifier=None):
        """
        Log KYC verification events
        """
        verifier_info = f"by {verifier.email}" if verifier else "automatically"
        AuditLogService.log_security_event(
            user,
            "KYC_VERIFICATION",
            f"Action: {action}, {verifier_info}",
            # IP would be added if available
        )