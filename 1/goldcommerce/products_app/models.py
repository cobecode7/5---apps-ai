import uuid
from decimal import Decimal

from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator
from django.utils.translation import gettext_lazy as _


class Category(models.Model):
    name = models.CharField(_("Name"), max_length=200, unique=True)
    description = models.TextField(_("Description"), blank=True)
    created_at = models.DateTimeField(_("Created At"), auto_now_add=True)
    updated_at = models.DateTimeField(_("Updated At"), auto_now=True)

    class Meta:
        verbose_name = _("Category")
        verbose_name_plural = _("Categories")
        ordering = ["name"]

    def __str__(self):
        return self.name


class Product(models.Model):
    KARAT_CHOICES = [
        (24, "24K - 99.9%"),
        (22, "22K - 91.6%"),
        (21, "21K - 87.5%"),
        (18, "18K - 75%"),
        (14, "14K - 58.3%"),
        (10, "10K - 41.7%"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(_("Name"), max_length=200)
    description = models.TextField(_("Description"))
    category = models.ForeignKey(Category, on_delete=models.CASCADE, related_name="products")
    product_code = models.CharField(_("Product Code"), max_length=50, unique=True)
    base_weight = models.DecimalField(
        _("Base Weight (grams)"),
        max_digits=10,
        decimal_places=3,
        help_text=_("Base weight in grams")
    )
    purity_karat = models.IntegerField(
        _("Purity Karat"),
        choices=KARAT_CHOICES,
        help_text=_("Gold purity in karats")
    )
    calculated_purity = models.DecimalField(
        _("Calculated Purity"),
        max_digits=5,
        decimal_places=4,
        validators=[MinValueValidator(Decimal('0.0001')), MaxValueValidator(Decimal('1.0000'))],
        help_text=_("Decimal representation of purity (e.g., 0.995 for 24k)")
    )
    gold_price_per_gram = models.DecimalField(
        _("Gold Price per Gram (SAR)"),
        max_digits=10,
        decimal_places=2,
        help_text=_("Current market price of gold per gram in SAR")
    )
    markup_percentage = models.DecimalField(
        _("Markup Percentage"),
        max_digits=5,
        decimal_places=2,
        default=Decimal('10.00'),
        help_text=_("Markup percentage added to base cost")
    )
    selling_price = models.DecimalField(
        _("Selling Price (SAR)"),
        max_digits=12,
        decimal_places=2,
        editable=False,  # Will be calculated automatically
        help_text=_("Final selling price in SAR")
    )
    is_active = models.BooleanField(_("Active"), default=True)
    created_at = models.DateTimeField(_("Created At"), auto_now_add=True)
    updated_at = models.DateTimeField(_("Updated At"), auto_now=True)

    class Meta:
        verbose_name = _("Product")
        verbose_name_plural = _("Products")
        ordering = ["name"]

    def __str__(self):
        return self.name

    def save(self, *args, **kwargs):
        # Calculate purity based on karat if not provided
        if not self.calculated_purity:
            karat_to_purity = {
                24: Decimal('0.999'),
                22: Decimal('0.916'),
                21: Decimal('0.875'),
                18: Decimal('0.750'),
                14: Decimal('0.583'),
                10: Decimal('0.416')
            }
            self.calculated_purity = karat_to_purity.get(self.purity_karat, Decimal('0.000'))

        # Calculate selling price: (weight * price_per_gram * purity) + markup
        base_cost = self.base_weight * self.gold_price_per_gram * self.calculated_purity
        markup_amount = base_cost * (self.markup_percentage / Decimal('100.0'))
        self.selling_price = base_cost + markup_amount

        super().save(*args, **kwargs)


class ProductImage(models.Model):
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name="images")
    image = models.ImageField(_("Image"), upload_to="product_images/")
    alt_text = models.CharField(_("Alt Text"), max_length=200, blank=True)
    is_primary = models.BooleanField(_("Primary Image"), default=False)

    class Meta:
        verbose_name = _("Product Image")
        verbose_name_plural = _("Product Images")

    def __str__(self):
        return f"{self.product.name} - Image"
