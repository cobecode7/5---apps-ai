from django.db import models
from django.core.validators import MinValueValidator
from django.utils.translation import gettext_lazy as _
from decimal import Decimal
from inventory_app.models import InventoryItem
from django.conf import settings
import uuid


class Order(models.Model):
    STATUS_CHOICES = [
        ('pending', _('Pending')),
        ('confirmed', _('Confirmed')),
        ('processing', _('Processing')),
        ('shipped', _('Shipped')),
        ('delivered', _('Delivered')),
        ('cancelled', _('Cancelled')),
    ]

    PAYMENT_STATUS_CHOICES = [
        ('pending', _('Pending')),
        ('paid', _('Paid')),
        ('failed', _('Failed')),
        ('refunded', _('Refunded')),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="orders")
    order_number = models.CharField(_("Order Number"), max_length=50, unique=True)
    status = models.CharField(_("Status"), max_length=20, choices=STATUS_CHOICES, default='pending')
    sub_total = models.DecimalField(_("Sub Total (SAR)"), max_digits=12, decimal_places=2, default=Decimal('0.00'))
    tax_amount = models.DecimalField(_("Tax Amount (SAR)"), max_digits=10, decimal_places=2, default=Decimal('0.00'))
    shipping_cost = models.DecimalField(_("Shipping Cost (SAR)"), max_digits=10, decimal_places=2, default=Decimal('0.00'))
    total_amount = models.DecimalField(_("Total Amount (SAR)"), max_digits=12, decimal_places=2, default=Decimal('0.00'))
    currency = models.CharField(_("Currency"), max_length=3, default="SAR")
    payment_status = models.CharField(_("Payment Status"), max_length=20, choices=PAYMENT_STATUS_CHOICES, default='pending')
    billing_address = models.TextField(_("Billing Address"))
    shipping_address = models.TextField(_("Shipping Address"))
    notes = models.TextField(_("Notes"), blank=True)
    created_at = models.DateTimeField(_("Created At"), auto_now_add=True)
    updated_at = models.DateTimeField(_("Updated At"), auto_now=True)

    class Meta:
        verbose_name = _("Order")
        verbose_name_plural = _("Orders")
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.order_number} - {self.user.username}"

    def save(self, *args, **kwargs):
        # Generate order number if not provided
        if not self.order_number:
            self.order_number = f"GC{self.created_at.strftime('%Y%m%d')}{str(self.id)[:8].upper()}"

        # Calculate total amount
        self.total_amount = self.sub_total + self.tax_amount + self.shipping_cost

        super().save(*args, **kwargs)

    @property
    def requires_kyc_verification(self):
        """Check if order requires KYC verification (above 50,000 SAR)"""
        return self.total_amount > Decimal('50000.00')


class OrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="items")
    inventory_item = models.ForeignKey(InventoryItem, on_delete=models.CASCADE, related_name="order_items")
    quantity = models.PositiveIntegerField(_("Quantity"), default=1, validators=[MinValueValidator(1)])
    unit_price = models.DecimalField(_("Unit Price (SAR)"), max_digits=12, decimal_places=2)
    total_price = models.DecimalField(_("Total Price (SAR)"), max_digits=12, decimal_places=2, editable=False)

    class Meta:
        verbose_name = _("Order Item")
        verbose_name_plural = _("Order Items")

    def __str__(self):
        return f"{self.order.order_number} - {self.inventory_item.product.name}"

    def save(self, *args, **kwargs):
        # Calculate total price
        self.total_price = self.unit_price * self.quantity
        super().save(*args, **kwargs)

        # Update the order's sub_total
        self.update_order_total()

    def update_order_total(self):
        """Update the parent order's sub_total and total_amount"""
        order = self.order
        order.sub_total = sum(item.total_price for item in order.items.all())
        order.save()


class Cart(models.Model):
    """Shopping cart model to temporarily store items before order creation"""
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="cart")
    created_at = models.DateTimeField(_("Created At"), auto_now_add=True)
    updated_at = models.DateTimeField(_("Updated At"), auto_now=True)

    class Meta:
        verbose_name = _("Cart")
        verbose_name_plural = _("Carts")

    def __str__(self):
        return f"Cart for {self.user.username}"

    @property
    def total_items(self):
        return self.items.count()

    @property
    def total_amount(self):
        return sum(item.total_price for item in self.items.all())


class CartItem(models.Model):
    cart = models.ForeignKey(Cart, on_delete=models.CASCADE, related_name="items")
    inventory_item = models.ForeignKey(InventoryItem, on_delete=models.CASCADE, related_name="cart_items")
    quantity = models.PositiveIntegerField(_("Quantity"), default=1, validators=[MinValueValidator(1)])
    added_at = models.DateTimeField(_("Added At"), auto_now_add=True)

    class Meta:
        verbose_name = _("Cart Item")
        verbose_name_plural = _("Cart Items")

    def __str__(self):
        return f"{self.cart.user.username} - {self.inventory_item.product.name}"

    @property
    def total_price(self):
        return self.inventory_item.product.selling_price * self.quantity
