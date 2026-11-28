from django.conf import settings
import django.contrib.auth.validators
import django.core.validators
from django.db import migrations, models
import django.db.models.deletion
import django.utils.timezone
import accounts.models


class Migration(migrations.Migration):

    initial = True

    dependencies = [
        ("auth", "0012_alter_user_first_name_max_length"),
    ]

    operations = [
        migrations.CreateModel(
            name="User",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("password", models.CharField(max_length=128, verbose_name="password")),
                ("last_login", models.DateTimeField(blank=True, null=True, verbose_name="last login")),
                ("is_superuser", models.BooleanField(default=False, help_text="Designates that this user has all permissions without explicitly assigning them.", verbose_name="superuser status")),
                ("username", models.CharField(error_messages={"unique": "A user with that username already exists."}, help_text="Required. 150 characters or fewer. Letters, digits and @/./+/-/_ only.", max_length=150, unique=True, validators=[django.contrib.auth.validators.UnicodeUsernameValidator()], verbose_name="username")),
                ("first_name", models.CharField(blank=True, max_length=150, verbose_name="first name")),
                ("last_name", models.CharField(blank=True, max_length=150, verbose_name="last name")),
                ("is_staff", models.BooleanField(default=False, help_text="Designates whether the user can log into this admin site.", verbose_name="staff status")),
                ("is_active", models.BooleanField(default=True, help_text="Designates whether this user should be treated as active. Unselect this instead of deleting accounts.", verbose_name="active")),
                ("date_joined", models.DateTimeField(default=django.utils.timezone.now, verbose_name="date joined")),
                ("email", models.EmailField(db_index=True, max_length=254, unique=True, verbose_name="البريد الإلكتروني")),
                ("full_name", models.CharField(blank=True, max_length=150, verbose_name="الاسم الكامل")),
                ("phone", models.CharField(blank=True, max_length=20, validators=[django.core.validators.RegexValidator(message="رقم الهاتف يجب أن يحتوي على أرقام صحيحة (من 8 إلى 15 رقماً).", regex="^\\+?[0-9]{8,15}$")], verbose_name="رقم الهاتف")),
                ("role", models.CharField(choices=[("admin", "مدير النظام"), ("staff", "موظف"), ("customer", "عميل")], db_index=True, default="customer", max_length=20, verbose_name="الدور")),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("groups", models.ManyToManyField(blank=True, help_text="The groups this user belongs to. A user will get all permissions granted to each of their groups.", related_name="user_set", related_query_name="user", to="auth.group", verbose_name="groups")),
                ("user_permissions", models.ManyToManyField(blank=True, help_text="Specific permissions for this user.", related_name="user_set", related_query_name="user", to="auth.permission", verbose_name="user permissions")),
            ],
            options={
                "verbose_name": "مستخدم",
                "verbose_name_plural": "المستخدمون",
                "ordering": ["-created_at"],
            },
            managers=[
                ("objects", accounts.models.UserManager()),
            ],
        ),
        migrations.CreateModel(
            name="CustomerProfile",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("phone", models.CharField(blank=True, max_length=20, validators=[django.core.validators.RegexValidator(message="رقم الهاتف يجب أن يحتوي على أرقام صحيحة (من 8 إلى 15 رقماً).", regex="^\\+?[0-9]{8,15}$")], verbose_name="رقم الهاتف")),
                ("governorate", models.CharField(blank=True, max_length=100, verbose_name="المحافظة")),
                ("city", models.CharField(blank=True, max_length=100, verbose_name="المدينة")),
                ("notes", models.TextField(blank=True, verbose_name="ملاحظات")),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("user", models.OneToOneField(on_delete=django.db.models.deletion.CASCADE, related_name="customer_profile", to=settings.AUTH_USER_MODEL, verbose_name="المستخدم")),
            ],
            options={
                "verbose_name": "ملف العميل",
                "verbose_name_plural": "ملفات العملاء",
            },
        ),
        migrations.CreateModel(
            name="Address",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("full_name", models.CharField(max_length=150, verbose_name="الاسم الكامل")),
                ("phone", models.CharField(max_length=20, validators=[django.core.validators.RegexValidator(message="رقم الهاتف يجب أن يحتوي على أرقام صحيحة (من 8 إلى 15 رقماً).", regex="^\\+?[0-9]{8,15}$")], verbose_name="رقم الهاتف")),
                ("governorate", models.CharField(max_length=100, verbose_name="المحافظة")),
                ("city", models.CharField(max_length=100, verbose_name="المدينة")),
                ("full_address", models.TextField(verbose_name="العنوان التفصيلي")),
                ("notes", models.TextField(blank=True, verbose_name="ملاحظات إضافية")),
                ("is_default", models.BooleanField(default=False, verbose_name="العنوان الافتراضي")),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("user", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="addresses", to=settings.AUTH_USER_MODEL, verbose_name="المستخدم")),
            ],
            options={
                "verbose_name": "عنوان",
                "verbose_name_plural": "العناوين",
                "ordering": ["-is_default", "-created_at"],
                "indexes": [models.Index(fields=["user", "is_default"], name="accounts_ad_user_id_c8244c_idx")],
            },
        ),
    ]
