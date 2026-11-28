"""Category, Product, ProductImage, PlantCareInformation, and Review models."""

import uuid
from decimal import Decimal
from django.conf import settings
from django.core.exceptions import ValidationError
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from django.utils.text import slugify


def build_unique_slug(model_cls, value, instance_pk=None):
    base = slugify(value, allow_unicode=True) or f"item-{uuid.uuid4().hex[:8]}"
    slug = base
    counter = 1
    qs = model_cls.objects.all()
    if instance_pk:
        qs = qs.exclude(pk=instance_pk)
    while qs.filter(slug=slug).exists():
        slug = f"{base}-{counter}"
        counter += 1
    return slug


class Category(models.Model):
    """Product category such as Indoor Plants, Outdoor Plants, Ornamental Trees, etc."""

    name = models.CharField("اسم التصنيف", max_length=120, unique=True)
    slug = models.SlugField("الرابط المختصر", max_length=140, unique=True, allow_unicode=True, blank=True)
    description = models.TextField("الوصف", blank=True)
    image = models.ImageField("صورة التصنيف", upload_to="categories/", blank=True, null=True)
    image_url = models.URLField("رابط صورة خارجي", blank=True)
    is_active = models.BooleanField("نشط", default=True, db_index=True)
    display_order = models.PositiveIntegerField("ترتيب العرض", default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "تصنيف"
        verbose_name_plural = "التصنيفات"
        ordering = ["display_order", "name"]

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = build_unique_slug(Category, self.name, self.pk)
        super().save(*args, **kwargs)

    @property
    def resolved_image(self):
        if self.image:
            return self.image.url
        return self.image_url or ""

    def __str__(self):
        return self.name


class Product(models.Model):
    """Plant or gardening product sold in the e-commerce store."""

    class ProductType(models.TextChoices):
        INDOOR = "indoor", "نبات داخلي"
        OUTDOOR = "outdoor", "نبات خارجي"
        ORNAMENTAL_TREE = "ornamental_tree", "شجرة زينة"
        FRUIT_TREE = "fruit_tree", "شجرة فاكهة"
        FLOWERING = "flowering", "نبات مزهر"
        GARDENING_SUPPLY = "gardening_supply", "مستلزمات حدائق"

    category = models.ForeignKey(
        Category,
        on_delete=models.PROTECT,
        related_name="products",
        verbose_name="التصنيف",
    )
    name = models.CharField("اسم المنتج", max_length=200, db_index=True)
    slug = models.SlugField("الرابط المختصر", max_length=220, unique=True, allow_unicode=True, blank=True)
    sku = models.CharField("رمز المنتج", max_length=50, unique=True, blank=True)
    description = models.TextField("الوصف")
    regular_price = models.DecimalField(
        "السعر الأساسي",
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(Decimal("0.01"))],
    )
    discount_price = models.DecimalField(
        "سعر الخصم",
        max_digits=10,
        decimal_places=2,
        blank=True,
        null=True,
        validators=[MinValueValidator(Decimal("0.01"))],
    )
    stock_quantity = models.PositiveIntegerField("الكمية المتوفرة", default=0, db_index=True)
    product_type = models.CharField(
        "نوع المنتج",
        max_length=30,
        choices=ProductType.choices,
        default=ProductType.INDOOR,
        db_index=True,
    )
    is_indoor = models.BooleanField("مناسب للداخل", default=True, db_index=True)
    is_outdoor = models.BooleanField("مناسب للخارج", default=False, db_index=True)
    is_featured = models.BooleanField("منتج مميز", default=False, db_index=True)
    is_active = models.BooleanField("نشط", default=True, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "منتج"
        verbose_name_plural = "المنتجات"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["is_active", "is_featured"]),
            models.Index(fields=["category", "is_active"]),
            models.Index(fields=["regular_price"]),
        ]
        constraints = [
            models.CheckConstraint(
                condition=models.Q(discount_price__isnull=True)
                | models.Q(discount_price__lt=models.F("regular_price")),
                name="discount_price_less_than_regular",
            )
        ]

    def clean(self):
        if self.discount_price is not None and self.discount_price >= self.regular_price:
            raise ValidationError(
                {"discount_price": "سعر الخصم يجب أن يكون أقل من السعر الأساسي."}
            )

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = build_unique_slug(Product, self.name, self.pk)
        if not self.sku:
            self.sku = f"MRJ-{uuid.uuid4().hex[:8].upper()}"
        self.full_clean()
        super().save(*args, **kwargs)

    @property
    def effective_price(self):
        if self.discount_price is not None and self.discount_price > 0:
            return self.discount_price
        return self.regular_price

    @property
    def is_in_stock(self):
        return self.stock_quantity > 0

    @property
    def discount_percentage(self):
        if self.discount_price and self.regular_price > 0:
            return round(((self.regular_price - self.discount_price) / self.regular_price) * 100)
        return 0

    def __str__(self):
        return self.name


class ProductImage(models.Model):
    """Gallery image for a product."""

    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE,
        related_name="images",
        verbose_name="المنتج",
    )
    image = models.ImageField("ملف الصورة", upload_to="products/", blank=True, null=True)
    image_url = models.URLField("رابط الصورة", blank=True)
    alt_text = models.CharField("النص البديل", max_length=200, blank=True)
    is_primary = models.BooleanField("صورة رئيسية", default=False)
    sort_order = models.PositiveIntegerField("الترتيب", default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "صورة منتج"
        verbose_name_plural = "صور المنتجات"
        ordering = ["-is_primary", "sort_order", "id"]

    @property
    def resolved_url(self):
        if self.image:
            return self.image.url
        return self.image_url or ""

    def __str__(self):
        return f"صورة {self.product.name}"


class PlantCareInformation(models.Model):
    """Detailed care instructions and botanical metadata for a plant product."""

    product = models.OneToOneField(
        Product,
        on_delete=models.CASCADE,
        related_name="care_info",
        verbose_name="المنتج",
    )
    plant_type = models.CharField("نوع النبات", max_length=120, blank=True)
    plant_size = models.CharField("حجم النبات", max_length=120, blank=True)
    sunlight_requirements = models.CharField("متطلبات الإضاءة والشمس", max_length=200, blank=True)
    watering_requirements = models.CharField("متطلبات الري", max_length=200, blank=True)
    soil_type = models.CharField("نوع التربة المناسبة", max_length=150, blank=True)
    humidity_level = models.CharField("درجة الرطوبة والحرارة", max_length=150, blank=True)
    care_instructions = models.TextField("تعليمات العناية الكاملة", blank=True)

    class Meta:
        verbose_name = "معلومات العناية بالنبات"
        verbose_name_plural = "معلومات العناية بالنباتات"

    def __str__(self):
        return f"العناية بـ {self.product.name}"


class Review(models.Model):
    """Customer product review and homepage testimonial support."""

    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE,
        related_name="reviews",
        verbose_name="المنتج",
        null=True,
        blank=True,
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        related_name="reviews",
        verbose_name="العميل",
        null=True,
        blank=True,
    )
    author_name = models.CharField("اسم العميل", max_length=120)
    author_city = models.CharField("المدينة", max_length=80, blank=True)
    rating = models.PositiveSmallIntegerField(
        "التقييم",
        validators=[MinValueValidator(1), MaxValueValidator(5)],
        default=5,
    )
    comment = models.TextField("التعليق")
    is_testimonial = models.BooleanField("عرض في آراء العملاء", default=False, db_index=True)
    is_approved = models.BooleanField("معتمد", default=True, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "تقييم"
        verbose_name_plural = "التقييمات"
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.author_name} ({self.rating}/5)"
