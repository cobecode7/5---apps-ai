from django.db import models
from django.utils.translation import gettext_lazy as _
from orders_app.models import Order
import uuid
import json


class Payment(models.Model):
    PAYMENT_METHOD_CHOICES = [
        ('mada', _('Mada')),
        ('sadad', _('Sadad')),
        ('credit_card', _('Credit Card')),
        ('bank_transfer', _('Bank Transfer')),
    ]

    STATUS_CHOICES = [
        ('pending', _('Pending')),
        ('completed', _('Completed')),
        ('failed', _('Failed')),
        ('refunded', _('Refunded')),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="payments")
    amount = models.DecimalField(_("Amount (SAR)"), max_digits=12, decimal_places=2)
    currency = models.CharField(_("Currency"), max_length=3, default="SAR")
    payment_method = models.CharField(_("Payment Method"), max_length=20, choices=PAYMENT_METHOD_CHOICES)
    transaction_id = models.CharField(_("Transaction ID"), max_length=100, unique=True)
    status = models.CharField(_("Status"), max_length=20, choices=STATUS_CHOICES, default='pending')
    reference_number = models.CharField(_("Reference Number"), max_length=100, blank=True)
    payment_date = models.DateTimeField(_("Payment Date"), null=True, blank=True)
    gateway_response = models.JSONField(_("Gateway Response"), blank=True, null=True,
                                       help_text=_("JSON response from payment gateway"))
    created_at = models.DateTimeField(_("Created At"), auto_now_add=True)

    class Meta:
        verbose_name = _("Payment")
        verbose_name_plural = _("Payments")
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.transaction_id} - {self.order.order_number}"

    def get_gateway_response_data(self):
        """Safely get gateway response data"""
        if self.gateway_response:
            try:
                return json.loads(self.gateway_response) if isinstance(self.gateway_response, str) else self.gateway_response
            except (json.JSONDecodeError, TypeError):
                return {}
        return {}


class PaymentMethod(models.Model):
    """Available payment methods for the store"""
    name = models.CharField(_("Name"), max_length=50)
    method_type = models.CharField(_("Method Type"), max_length=50, choices=Payment.PAYMENT_METHOD_CHOICES)
    is_active = models.BooleanField(_("Active"), default=True)
    is_local = models.BooleanField(_("Local Payment"), default=False)  # For Mada/Sadad
    description = models.TextField(_("Description"), blank=True)
    order = models.PositiveIntegerField(_("Order"), default=0,
                                       help_text=_("Order in which payment methods appear during checkout"))
    created_at = models.DateTimeField(_("Created At"), auto_now_add=True)
    updated_at = models.DateTimeField(_("Updated At"), auto_now=True)

    class Meta:
        verbose_name = _("Payment Method")
        verbose_name_plural = _("Payment Methods")
        ordering = ["order"]

    def __str__(self):
        return self.name
