import uuid

from django.db import models
from django.utils.translation import gettext_lazy as _
from products_app.models import Product


class InventoryItem(models.Model):
    STATUS_CHOICES = [
        ('available', _('Available')),
        ('reserved', _('Reserved')),
        ('sold', _('Sold')),
        ('damaged', _('Damaged')),
        ('on_hold', _('On Hold')),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name="inventory_items")
    serial_number = models.CharField(_("Serial Number"), max_length=100, unique=True)
    actual_weight = models.DecimalField(
        _("Actual Weight (grams)"),
        max_digits=10,
        decimal_places=3,
        help_text=_("Actual weight of this specific item in grams")
    )
    purchase_price = models.DecimalField(
        _("Purchase Price (SAR)"),
        max_digits=12,
        decimal_places=2,
        help_text=_("Cost when this item was acquired")
    )
    location = models.CharField(
        _("Location"),
        max_length=100,
        help_text=_("Warehouse/shelf location")
    )
    status = models.CharField(
        _("Status"),
        max_length=20,
        choices=STATUS_CHOICES,
        default='available'
    )
    is_active = models.BooleanField(_("Active"), default=True)
    created_at = models.DateTimeField(_("Created At"), auto_now_add=True)
    updated_at = models.DateTimeField(_("Updated At"), auto_now=True)

    class Meta:
        verbose_name = _("Inventory Item")
        verbose_name_plural = _("Inventory Items")
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.product.name} - {self.serial_number}"

    def save(self, *args, **kwargs):
        # If actual weight is not provided, use product's base weight
        if not self.actual_weight:
            self.actual_weight = self.product.base_weight

        # If purchase price is not provided, calculate from product's gold price
        if not self.purchase_price:
            # Calculate based on gold content: weight * gold_price_per_gram * purity
            gold_content = self.actual_weight * self.product.gold_price_per_gram * self.product.calculated_purity
            self.purchase_price = gold_content  # Base on gold value, not selling price

        super().save(*args, **kwargs)

    @property
    def current_value(self):
        """Calculate current value based on current gold market price and purity"""
        return self.actual_weight * self.product.gold_price_per_gram * self.product.calculated_purity
