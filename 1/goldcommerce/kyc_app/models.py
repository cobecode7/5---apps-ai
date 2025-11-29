from django.db import models
from django.utils.translation import gettext_lazy as _
from django.conf import settings
from orders_app.models import Order
from config.encrypted_fields import EncryptedCharField
import uuid


class KYCDocument(models.Model):
    DOCUMENT_TYPE_CHOICES = [
        ('national_id', _('National ID')),
        ('passport', _('Passport')),
        ('driving_license', _('Driving License')),
        ('residence_visa', _('Residence Visa')),
    ]

    STATUS_CHOICES = [
        ('pending', _('Pending')),
        ('approved', _('Approved')),
        ('rejected', _('Rejected')),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="kyc_documents")
    document_type = models.CharField(_("Document Type"), max_length=20, choices=DOCUMENT_TYPE_CHOICES)
    document_number = EncryptedCharField(_("Document Number"), max_length=50, encryption_enabled=True)
    document_front = models.ImageField(_("Document Front"), upload_to="kyc_documents/front/")
    document_back = models.ImageField(_("Document Back"), upload_to="kyc_documents/back/", blank=True, null=True)
    status = models.CharField(_("Status"), max_length=20, choices=STATUS_CHOICES, default='pending')
    verified_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        related_name="verified_kyc_documents",
        null=True,
        blank=True
    )
    verified_at = models.DateTimeField(_("Verified At"), null=True, blank=True)
    notes = models.TextField(_("Notes"), blank=True)
    created_at = models.DateTimeField(_("Created At"), auto_now_add=True)
    updated_at = models.DateTimeField(_("Updated At"), auto_now=True)

    class Meta:
        verbose_name = _("KYC Document")
        verbose_name_plural = _("KYC Documents")
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.user.username} - {self.get_document_type_display()}: {self.document_number}"


class KYCVerification(models.Model):
    VERIFICATION_STATUS_CHOICES = [
        ('pending', _('Pending')),
        ('approved', _('Approved')),
        ('rejected', _('Rejected')),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="kyc_verifications")
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="kyc_verifications")
    kyc_document = models.ForeignKey(KYCDocument, on_delete=models.CASCADE, related_name="kyc_verifications")
    verification_required = models.BooleanField(_("Verification Required"), default=False)
    verification_status = models.CharField(
        _("Verification Status"),
        max_length=20,
        choices=VERIFICATION_STATUS_CHOICES,
        default='pending'
    )
    verified_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        related_name="verified_kyc_orders",
        null=True,
        blank=True
    )
    verified_at = models.DateTimeField(_("Verified At"), null=True, blank=True)
    notes = models.TextField(_("Notes"), blank=True)
    created_at = models.DateTimeField(_("Created At"), auto_now_add=True)

    class Meta:
        verbose_name = _("KYC Verification")
        verbose_name_plural = _("KYC Verifications")
        ordering = ["-created_at"]
        unique_together = ('order', 'user')  # Each order by user can have only one kyc verification

    def __str__(self):
        return f"{self.order.order_number} - {self.user.username} - {self.get_verification_status_display()}"
