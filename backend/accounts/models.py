"""User, CustomerProfile, and Address models with role-based permissions."""

from django.contrib.auth.models import AbstractUser, BaseUserManager
from django.core.validators import RegexValidator
from django.db import models


phone_validator = RegexValidator(
    regex=r"^\+?[0-9]{8,15}$",
    message="رقم الهاتف يجب أن يحتوي على أرقام صحيحة (من 8 إلى 15 رقماً).",
)


class UserManager(BaseUserManager):
    """Custom manager using email as the primary identifier."""

    use_in_migrations = True

    def _create_user(self, email, password, **extra_fields):
        if not email:
            raise ValueError("البريد الإلكتروني مطلوب.")
        email = self.normalize_email(email)
        username = extra_fields.pop("username", None) or email
        user = self.model(email=email, username=username, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_user(self, email, password=None, **extra_fields):
        extra_fields.setdefault("is_staff", False)
        extra_fields.setdefault("is_superuser", False)
        extra_fields.setdefault("role", User.Role.CUSTOMER)
        return self._create_user(email, password, **extra_fields)

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        extra_fields.setdefault("role", User.Role.ADMIN)
        if extra_fields.get("is_staff") is not True:
            raise ValueError("Superuser must have is_staff=True.")
        if extra_fields.get("is_superuser") is not True:
            raise ValueError("Superuser must have is_superuser=True.")
        return self._create_user(email, password, **extra_fields)


class User(AbstractUser):
    """Custom user supporting role-based access control."""

    class Role(models.TextChoices):
        ADMIN = "admin", "مدير النظام"
        STAFF = "staff", "موظف"
        CUSTOMER = "customer", "عميل"

    email = models.EmailField("البريد الإلكتروني", unique=True, db_index=True)
    full_name = models.CharField("الاسم الكامل", max_length=150, blank=True)
    phone = models.CharField(
        "رقم الهاتف", max_length=20, blank=True, validators=[phone_validator]
    )
    role = models.CharField(
        "الدور",
        max_length=20,
        choices=Role.choices,
        default=Role.CUSTOMER,
        db_index=True,
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = []

    objects = UserManager()

    class Meta:
        verbose_name = "مستخدم"
        verbose_name_plural = "المستخدمون"
        ordering = ["-created_at"]

    def save(self, *args, **kwargs):
        if not self.username:
            self.username = self.email
        if self.role in (self.Role.ADMIN, self.Role.STAFF):
            self.is_staff = True
        super().save(*args, **kwargs)

    def __str__(self):
        return self.full_name or self.email


class CustomerProfile(models.Model):
    """Extended profile data for store customers."""

    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name="customer_profile",
        verbose_name="المستخدم",
    )
    phone = models.CharField(
        "رقم الهاتف", max_length=20, blank=True, validators=[phone_validator]
    )
    governorate = models.CharField("المحافظة", max_length=100, blank=True)
    city = models.CharField("المدينة", max_length=100, blank=True)
    notes = models.TextField("ملاحظات", blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "ملف العميل"
        verbose_name_plural = "ملفات العملاء"

    def __str__(self):
        return f"ملف {self.user.email}"


class Address(models.Model):
    """Saved shipping addresses for a customer."""

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="addresses",
        verbose_name="المستخدم",
    )
    full_name = models.CharField("الاسم الكامل", max_length=150)
    phone = models.CharField(
        "رقم الهاتف", max_length=20, validators=[phone_validator]
    )
    governorate = models.CharField("المحافظة", max_length=100)
    city = models.CharField("المدينة", max_length=100)
    full_address = models.TextField("العنوان التفصيلي")
    notes = models.TextField("ملاحظات إضافية", blank=True)
    is_default = models.BooleanField("العنوان الافتراضي", default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "عنوان"
        verbose_name_plural = "العناوين"
        ordering = ["-is_default", "-created_at"]
        indexes = [
            models.Index(fields=["user", "is_default"]),
        ]

    def save(self, *args, **kwargs):
        if self.is_default:
            Address.objects.filter(user=self.user, is_default=True).exclude(
                pk=self.pk
            ).update(is_default=False)
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.full_name} - {self.governorate} / {self.city}"
