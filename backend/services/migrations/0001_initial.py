from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):

    initial = True

    dependencies = []

    operations = [
        migrations.CreateModel(
            name="ProjectGallery",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("title", models.CharField(max_length=160, verbose_name="عنوان المشروع")),
                ("location", models.CharField(blank=True, max_length=120, verbose_name="الموقع")),
                ("category_label", models.CharField(blank=True, max_length=100, verbose_name="التصنيف")),
                ("description", models.TextField(blank=True, verbose_name="وصف المشروع")),
                ("image", models.ImageField(blank=True, null=True, upload_to="projects/", verbose_name="صورة المشروع")),
                ("image_url", models.URLField(blank=True, verbose_name="رابط صورة خارجي")),
                ("display_order", models.PositiveIntegerField(default=0, verbose_name="ترتيب العرض")),
                ("is_active", models.BooleanField(default=True, verbose_name="نشط")),
                ("created_at", models.DateTimeField(auto_now_add=True)),
            ],
            options={
                "verbose_name": "مشروع سابق",
                "verbose_name_plural": "معرض المشاريع السابقة",
                "ordering": ["display_order", "-created_at"],
            },
        ),
        migrations.CreateModel(
            name="Service",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("name", models.CharField(max_length=160, verbose_name="اسم الخدمة")),
                ("slug", models.SlugField(allow_unicode=True, blank=True, max_length=180, unique=True, verbose_name="الرابط المختصر")),
                ("short_description", models.CharField(blank=True, max_length=300, verbose_name="وصف مختصر")),
                ("description", models.TextField(verbose_name="وصف الخدمة")),
                ("features", models.JSONField(blank=True, default=list, verbose_name="مميزات الخدمة")),
                ("image", models.ImageField(blank=True, null=True, upload_to="services/", verbose_name="صورة الخدمة")),
                ("image_url", models.URLField(blank=True, verbose_name="رابط صورة خارجي")),
                ("is_active", models.BooleanField(db_index=True, default=True, verbose_name="نشط")),
                ("display_order", models.PositiveIntegerField(default=0, verbose_name="ترتيب العرض")),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
            ],
            options={
                "verbose_name": "خدمة",
                "verbose_name_plural": "الخدمات",
                "ordering": ["display_order", "-created_at"],
            },
        ),
        migrations.CreateModel(
            name="ServiceInquiry",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("service_type", models.CharField(max_length=160, verbose_name="نوع الخدمة المطلوبة")),
                ("customer_name", models.CharField(max_length=150, verbose_name="اسم العميل")),
                ("phone", models.CharField(max_length=25, verbose_name="رقم الهاتف")),
                ("email", models.EmailField(max_length=254, verbose_name="البريد الإلكتروني")),
                ("location", models.CharField(max_length=200, verbose_name="الموقع / المدينة")),
                ("project_description", models.TextField(verbose_name="وصف المشروع")),
                ("image", models.ImageField(blank=True, null=True, upload_to="inquiries/", verbose_name="صورة الموقع (اختياري)")),
                ("status", models.CharField(choices=[("new", "طلب جديد"), ("contacted", "تم التواصل"), ("quoted", "تم إرسال عرض السعر"), ("in_progress", "قيد التنفيذ"), ("completed", "مكتمل"), ("cancelled", "ملغي")], db_index=True, default="new", max_length=20, verbose_name="الحالة")),
                ("admin_notes", models.TextField(blank=True, verbose_name="ملاحظات الإدارة")),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("service", models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.SET_NULL, related_name="inquiries", to="services.service", verbose_name="الخدمة")),
            ],
            options={
                "verbose_name": "طلب خدمة",
                "verbose_name_plural": "طلبات الخدمات",
                "ordering": ["-created_at"],
            },
        ),
    ]
