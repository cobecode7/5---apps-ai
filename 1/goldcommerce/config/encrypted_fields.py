import logging
from django.db import models
from .security_utils import DataEncryptionService


logger = logging.getLogger(__name__)


class EncryptedTextField(models.TextField):
    """
    A text field that automatically encrypts and decrypts its content
    """

    def __init__(self, *args, **kwargs):
        self.encryption_enabled = kwargs.pop('encryption_enabled', True)
        super().__init__(*args, **kwargs)

    def from_db_value(self, value, expression, connection):
        if value is None or not self.encryption_enabled:
            return value

        try:
            # Decrypt the value when reading from the database
            encryption_service = DataEncryptionService()
            return encryption_service.decrypt_data(value)
        except Exception as e:
            # If decryption fails, return the raw value
            logger.warning(f"Could not decrypt text field: {e}")
            return value

    def to_python(self, value):
        # Ensure we don't encrypt an already encrypted value
        return value

    def get_prep_value(self, value):
        if value is None or not self.encryption_enabled or not value:
            return value

        try:
            # Encrypt the value before saving to the database
            encryption_service = DataEncryptionService()
            return encryption_service.encrypt_data(value)
        except Exception as e:
            # If encryption fails, save as-is
            logger.error(f"Could not encrypt text field: {e}")
            return value


class EncryptedCharField(models.CharField):
    """
    A char field that automatically encrypts and decrypts its content
    """

    def __init__(self, *args, **kwargs):
        self.encryption_enabled = kwargs.pop('encryption_enabled', True)
        super().__init__(*args, **kwargs)

    def from_db_value(self, value, expression, connection):
        if value is None or not self.encryption_enabled:
            return value

        try:
            # Decrypt the value when reading from the database
            encryption_service = DataEncryptionService()
            return encryption_service.decrypt_data(value)
        except Exception as e:
            # If decryption fails, return the raw value
            logger.warning(f"Could not decrypt char field: {e}")
            return value

    def to_python(self, value):
        return value

    def get_prep_value(self, value):
        if value is None or not self.encryption_enabled or not value:
            return value

        try:
            # Encrypt the value before saving to the database
            encryption_service = DataEncryptionService()
            return encryption_service.encrypt_data(value)
        except Exception as e:
            # If encryption fails, save as-is
            logger.error(f"Could not encrypt char field: {e}")
            return value