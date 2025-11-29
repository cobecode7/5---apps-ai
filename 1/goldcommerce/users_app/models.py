from django.db import models
from django.contrib.auth.models import AbstractUser
from django.utils.translation import gettext_lazy as _
from config.encrypted_fields import EncryptedCharField


class User(AbstractUser):
    """
    Custom User model that extends Django's AbstractUser
    """
    email = models.EmailField(_("Email Address"), unique=True)
    phone_number = EncryptedCharField(_("Phone Number"), max_length=15, blank=True, encryption_enabled=True)
    date_of_birth = models.DateField(_("Date of Birth"), null=True, blank=True)
    nationality = models.CharField(_("Nationality"), max_length=50, blank=True)
    id_verification_required = models.BooleanField(_("ID Verification Required"), default=False)
    kyc_verified = models.BooleanField(_("KYC Verified"), default=False)
    created_at = models.DateTimeField(_("Created At"), auto_now_add=True)
    updated_at = models.DateTimeField(_("Updated At"), auto_now=True)

    USERNAME_FIELD = 'email'  # Use email as the unique identifier
    REQUIRED_FIELDS = ['username']  # Required fields besides email and password

    class Meta:
        verbose_name = _("User")
        verbose_name_plural = _("Users")
        ordering = ["-created_at"]

    def __str__(self):
        return self.email

    @property
    def full_name(self):
        """Return full name of the user"""
        if self.first_name and self.last_name:
            return f"{self.first_name} {self.last_name}"
        elif self.first_name:
            return self.first_name
        elif self.last_name:
            return self.last_name
        else:
            return self.username
