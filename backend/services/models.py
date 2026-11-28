"""Landscaping Service, ServiceInquiry, and ProjectGallery models."""

import uuid
from django.db import models
from django.utils.text import slugify


class Service(models.Model):
    """Landscaping service offered by the company."""

    name = models.CharField("اسم الخدمة", max_length=160)
    slug = models.SlugField("الرابط المختصر", max_length=180, unique=True, allow_unicode=True, blank=True)
    short_description = models.CharField("وصف مختصر", max_length=300, blank=True)
    description = models.TextField("وصف الخدمة")
    features = models.JSONField("مميزات الخدمة", default=list, blank=True)
    image = models.ImageField("صورة الخدمة", upload_to="services/", blank=True, null=True)
    image_url = models.URLField("رابط صورة خارجي", blank=True)
    is_active = models.BooleanField("نشطة", default=True, db_index=True)
    display_order = models.PositiveIntegerField("ترتيب العرض", default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "خدمة"
        verbose_name_plural = "الخدمات"
        ordering = ["display_order", "-created_at"]

    def save(self, *args, **kwargs):
        if not self.slug:
            base = slugify(self.name, allow_unicode=True) or f"srv-{uuid.uuid4().hex[:8]}"
            slug = base
            counter = 1
            while Service.objects.exclude(pk=self.pk).filter(slug=slug).exists():
                slug = f"{base}-{counter}"
                counter += 1
            self.slug = slug
        super().save(*args, **kwargs)

    def __str__(self):
        return self.name


class ServiceInquiry(models.Model):
    """Customer inquiry / request for a landscaping service."""

    class Status(models.TextChoices):
        NEW = "new", "طلب جديد"
        CONTACTED = "contacted", "تم التواصل"
        QUOTED = "quoted", "تم إرسال عرض السعر"
        IN_PROGRESS = "in_progress", "قيد التنفيذ"
        COMPLETED = "completed", "مكتمل"
        CANCELLED = "cancelled", "ملغي"

    service = models.ForeignKey(
        Service,
        on_delete=models.SET_NULL,
        related_name="inquiries",
        verbose_name="الخدمة",
        null=True,
        blank=True,
    )
    service_type = models.CharField("نوع الخدمة المطلوبة", max_length=160)
    customer_name = models.CharField("اسم العميل", max_length=150)
    phone = models.CharField("رقم الهاتف", max_length=25)
    email = models.EmailField("البريد الإلكتروني")
    location = models.CharField("الموقع / المدينة", max_length=200)
    project_description = models.TextField("وصف المشروع")
    image = models.ImageField("صورة الموقع (اختياري)", upload_to="inquiries/", blank=True, null=True)
    status = models.CharField(
        "الحالة",
        max_length=20,
        choices=Status.choices,
        default=Status.NEW,
        db_index=True,
    )
    admin_notes = models.TextField("ملاحظات الإدارة", blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "طلب خدمة"
        verbose_name_plural = "طلبات الخدمات"
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.customer_name} - {self.service_type}"


class ProjectGallery(models.Model):
    """Previous landscaping project showcase for About Us & portfolio."""

    title = models.CharField("عنوان المشروع", max_length=160)
    location = models.CharField("الموقع", max_length=120, blank=True)
    category_label = models.CharField("التصنيف", max_length=100, blank=True)
    description = models.TextField("وصف المشروع", blank=True)
    image = models.ImageField("صورة المشروع", upload_to="projects/", blank=True, null=True)
    image_url = models.URLField("رابط صورة خارجي", blank=True)
    display_order = models.PositiveIntegerField("ترتيب العرض", default=0)
    is_active = models.BooleanField("نشط", default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "مشروع سابق"
        verbose_name_plural = "معرض المشاريع السابقة"
        ordering = ["display_order", "-created_at"]

    def __str__(self):
        return self.title
