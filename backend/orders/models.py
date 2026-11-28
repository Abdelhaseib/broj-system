"""Cart, CartItem, Order, OrderItem, and Payment models."""

from decimal import Decimal
import uuid
from django.conf import settings
from django.core.validators import MinValueValidator
from django.db import models

from catalog.models import Product


class Cart(models.Model):
    """Persistent shopping cart linked to an authenticated user or a session key."""

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="cart",
        verbose_name="المستخدم",
        null=True,
        blank=True,
    )
    session_key = models.CharField(
        "مفتاح الجلسة", max_length=120, unique=True, null=True, blank=True, db_index=True
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "سلة التسوق"
        verbose_name_plural = "سلال التسوق"

    @property
    def subtotal(self):
        total = Decimal("0.00")
        for item in self.items.select_related("product"):
            total += item.line_total
        return total

    @property
    def total_items(self):
        return sum(item.quantity for item in self.items.all())

    def __str__(self):
        owner = self.user.email if self.user else self.session_key
        return f"سلة ({owner})"


class CartItem(models.Model):
    """Line item inside a shopping cart."""

    cart = models.ForeignKey(
        Cart, on_delete=models.CASCADE, related_name="items", verbose_name="السلة"
    )
    product = models.ForeignKey(
        Product, on_delete=models.CASCADE, related_name="cart_items", verbose_name="المنتج"
    )
    quantity = models.PositiveIntegerField(
        "الكمية", default=1, validators=[MinValueValidator(1)]
    )
    added_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "عنصر السلة"
        verbose_name_plural = "عناصر السلة"
        constraints = [
            models.UniqueConstraint(
                fields=["cart", "product"], name="unique_product_per_cart"
            )
        ]

    @property
    def unit_price(self):
        return self.product.effective_price

    @property
    def line_total(self):
        return self.unit_price * self.quantity

    def __str__(self):
        return f"{self.product.name} × {self.quantity}"


class Order(models.Model):
    """Customer order supporting Cash on Delivery and FawryPay online payments."""

    class Status(models.TextChoices):
        NEW = "new", "طلب جديد"
        UNDER_REVIEW = "under_review", "قيد المراجعة"
        CONFIRMED = "confirmed", "تم التأكيد"
        PREPARING = "preparing", "قيد التجهيز"
        SHIPPED = "shipped", "تم الشحن"
        DELIVERED = "delivered", "تم التسليم"
        CANCELLED = "cancelled", "ملغي"

    class PaymentMethod(models.TextChoices):
        COD = "cod", "الدفع عند الاستلام"
        FAWRY = "fawry", "الدفع الإلكتروني (فوري)"

    class PaymentStatus(models.TextChoices):
        PENDING = "pending", "في انتظار الدفع"
        PAID = "paid", "تم الدفع"
        FAILED = "failed", "فشل الدفع"
        REFUNDED = "refunded", "مسترد"

    order_number = models.CharField("رقم الطلب", max_length=32, unique=True, db_index=True)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        related_name="orders",
        verbose_name="العميل",
        null=True,
        blank=True,
    )
    # Shipping & Customer snapshot
    full_name = models.CharField("الاسم الكامل", max_length=150)
    phone = models.CharField("رقم الهاتف", max_length=25, db_index=True)
    email = models.EmailField("البريد الإلكتروني")
    governorate = models.CharField("المحافظة", max_length=100)
    city = models.CharField("المدينة", max_length=100)
    full_address = models.TextField("العنوان التفصيلي")
    notes = models.TextField("ملاحظات إضافية", blank=True)

    # Financials
    subtotal = models.DecimalField("المجموع الفرعي", max_digits=12, decimal_places=2)
    shipping_fee = models.DecimalField("رسوم التوصيل", max_digits=10, decimal_places=2)
    total_amount = models.DecimalField("الإجمالي النهائي", max_digits=12, decimal_places=2)
    currency = models.CharField("العملة", max_length=10, default="EGP")

    # Statuses
    status = models.CharField(
        "حالة الطلب",
        max_length=20,
        choices=Status.choices,
        default=Status.NEW,
        db_index=True,
    )
    payment_method = models.CharField(
        "طريقة الدفع",
        max_length=20,
        choices=PaymentMethod.choices,
        default=PaymentMethod.COD,
    )
    payment_status = models.CharField(
        "حالة الدفع",
        max_length=20,
        choices=PaymentStatus.choices,
        default=PaymentStatus.PENDING,
        db_index=True,
    )
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "طلب"
        verbose_name_plural = "الطلبات"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["status", "created_at"]),
            models.Index(fields=["order_number", "phone"]),
        ]

    @staticmethod
    def generate_order_number():
        return f"MRJ-{uuid.uuid4().hex[:8].upper()}"

    def save(self, *args, **kwargs):
        if not self.order_number:
            self.order_number = self.generate_order_number()
        super().save(*args, **kwargs)

    def __str__(self):
        return f"طلب {self.order_number}"


class OrderItem(models.Model):
    """Snapshot of a purchased product inside an order."""

    order = models.ForeignKey(
        Order, on_delete=models.CASCADE, related_name="items", verbose_name="الطلب"
    )
    product = models.ForeignKey(
        Product,
        on_delete=models.SET_NULL,
        related_name="order_items",
        verbose_name="المنتج",
        null=True,
    )
    product_name = models.CharField("اسم المنتج", max_length=200)
    product_image = models.URLField("صورة المنتج", blank=True)
    unit_price = models.DecimalField("سعر الوحدة", max_digits=10, decimal_places=2)
    quantity = models.PositiveIntegerField("الكمية", validators=[MinValueValidator(1)])
    line_total = models.DecimalField("الإجمالي", max_digits=12, decimal_places=2)

    class Meta:
        verbose_name = "عنصر الطلب"
        verbose_name_plural = "عناصر الطلب"

    def __str__(self):
        return f"{self.product_name} × {self.quantity}"


class Payment(models.Model):
    """Payment transaction record with FawryPay reference & server-side verification state."""

    class Status(models.TextChoices):
        INITIATED = "initiated", "تم البدء"
        PENDING = "pending", "في انتظار الدفع"
        PAID = "paid", "مدفوع"
        FAILED = "failed", "فشل"
        EXPIRED = "expired", "منتهي الصلاحية"
        REFUNDED = "refunded", "مسترد"

    order = models.OneToOneField(
        Order, on_delete=models.CASCADE, related_name="payment", verbose_name="الطلب"
    )
    method = models.CharField(
        "وسيلة الدفع",
        max_length=20,
        choices=Order.PaymentMethod.choices,
        default=Order.PaymentMethod.COD,
    )
    amount = models.DecimalField("المبلغ", max_digits=12, decimal_places=2)
    currency = models.CharField("العملة", max_length=10, default="EGP")
    status = models.CharField(
        "حالة المعاملة",
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING,
        db_index=True,
    )
    merchant_ref_number = models.CharField(
        "المرجع التجاري", max_length=64, unique=True, db_index=True
    )
    gateway_reference = models.CharField("مرجع بوابة الدفع", max_length=120, blank=True)
    payment_url = models.URLField("رابط الدفع", blank=True)
    gateway_response = models.JSONField("استجابة البوابة", default=dict, blank=True)
    verified_at = models.DateTimeField("تاريخ التحقق", null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "معاملة دفع"
        verbose_name_plural = "معاملات الدفع"
        ordering = ["-created_at"]

    def __str__(self):
        return f"دفع {self.merchant_ref_number} ({self.get_status_display()})"
