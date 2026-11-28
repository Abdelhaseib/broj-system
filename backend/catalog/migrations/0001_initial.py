from decimal import Decimal
from django.conf import settings
import django.core.validators
from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):

    initial = True

    dependencies = [
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]

    operations = [
        migrations.CreateModel(
            name="Category",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("name", models.CharField(max_length=120, unique=True, verbose_name="اسم التصنيف")),
                ("slug", models.SlugField(allow_unicode=True, blank=True, max_length=140, unique=True, verbose_name="الرابط المختصر")),
                ("description", models.TextField(blank=True, verbose_name="الوصف")),
                ("image", models.ImageField(blank=True, null=True, upload_to="categories/", verbose_name="صورة التصنيف")),
                ("image_url", models.URLField(blank=True, verbose_name="رابط صورة خارجي")),
                ("is_active", models.BooleanField(db_index=True, default=True, verbose_name="نشط")),
                ("display_order", models.PositiveIntegerField(default=0, verbose_name="ترتيب العرض")),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
            ],
            options={
                "verbose_name": "تصنيف",
                "verbose_name_plural": "التصنيفات",
                "ordering": ["display_order", "name"],
            },
        ),
        migrations.CreateModel(
            name="Product",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("name", models.CharField(db_index=True, max_length=200, verbose_name="اسم المنتج")),
                ("slug", models.SlugField(allow_unicode=True, blank=True, max_length=220, unique=True, verbose_name="الرابط المختصر")),
                ("sku", models.CharField(blank=True, max_length=50, unique=True, verbose_name="رمز المنتج")),
                ("description", models.TextField(verbose_name="الوصف")),
                ("regular_price", models.DecimalField(decimal_places=2, max_digits=10, validators=[django.core.validators.MinValueValidator(Decimal("0.01"))], verbose_name="السعر الأساسي")),
                ("discount_price", models.DecimalField(blank=True, decimal_places=2, max_digits=10, null=True, validators=[django.core.validators.MinValueValidator(Decimal("0.01"))], verbose_name="سعر الخصم")),
                ("stock_quantity", models.PositiveIntegerField(db_index=True, default=0, verbose_name="الكمية المتوفرة")),
                ("product_type", models.CharField(choices=[("indoor", "نبات داخلي"), ("outdoor", "نبات خارجي"), ("ornamental_tree", "شجرة زينة"), ("fruit_tree", "شجرة فاكهة"), ("flowering", "نبات مزهر"), ("gardening_supply", "مستلزمات حدائق")], db_index=True, default="indoor", max_length=30, verbose_name="نوع المنتج")),
                ("is_indoor", models.BooleanField(db_index=True, default=True, verbose_name="مناسب للداخل")),
                ("is_outdoor", models.BooleanField(db_index=True, default=False, verbose_name="مناسب للخارج")),
                ("is_featured", models.BooleanField(db_index=True, default=False, verbose_name="منتج مميز")),
                ("is_active", models.BooleanField(db_index=True, default=True, verbose_name="نشط")),
                ("created_at", models.DateTimeField(auto_now_add=True, db_index=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("category", models.ForeignKey(on_delete=django.db.models.deletion.PROTECT, related_name="products", to="catalog.category", verbose_name="التصنيف")),
            ],
            options={
                "verbose_name": "منتج",
                "verbose_name_plural": "المنتجات",
                "ordering": ["-created_at"],
            },
        ),
        migrations.CreateModel(
            name="Review",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("author_name", models.CharField(max_length=120, verbose_name="اسم العميل")),
                ("author_city", models.CharField(blank=True, max_length=80, verbose_name="المدينة")),
                ("rating", models.PositiveSmallIntegerField(default=5, validators=[django.core.validators.MinValueValidator(1), django.core.validators.MaxValueValidator(5)], verbose_name="التقييم")),
                ("comment", models.TextField(verbose_name="التعليق")),
                ("is_testimonial", models.BooleanField(db_index=True, default=False, verbose_name="عرض في آراء العملاء")),
                ("is_approved", models.BooleanField(db_index=True, default=True, verbose_name="معتمد")),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("product", models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.CASCADE, related_name="reviews", to="catalog.product", verbose_name="المنتج")),
                ("user", models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.SET_NULL, related_name="reviews", to=settings.AUTH_USER_MODEL, verbose_name="العميل")),
            ],
            options={
                "verbose_name": "تقييم",
                "verbose_name_plural": "التقييمات",
                "ordering": ["-created_at"],
            },
        ),
        migrations.CreateModel(
            name="ProductImage",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("image", models.ImageField(blank=True, null=True, upload_to="products/", verbose_name="ملف الصورة")),
                ("image_url", models.URLField(blank=True, verbose_name="رابط الصورة")),
                ("alt_text", models.CharField(blank=True, max_length=200, verbose_name="النص البديل")),
                ("is_primary", models.BooleanField(default=False, verbose_name="صورة رئيسية")),
                ("sort_order", models.PositiveIntegerField(default=0, verbose_name="الترتيب")),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("product", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="images", to="catalog.product", verbose_name="المنتج")),
            ],
            options={
                "verbose_name": "صورة منتج",
                "verbose_name_plural": "صور المنتجات",
                "ordering": ["-is_primary", "sort_order", "id"],
            },
        ),
        migrations.CreateModel(
            name="PlantCareInformation",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("plant_type", models.CharField(blank=True, max_length=120, verbose_name="نوع النبات")),
                ("plant_size", models.CharField(blank=True, max_length=120, verbose_name="حجم النبات")),
                ("sunlight_requirements", models.CharField(blank=True, max_length=200, verbose_name="متطلبات الإضاءة والشمس")),
                ("watering_requirements", models.CharField(blank=True, max_length=200, verbose_name="متطلبات الري")),
                ("soil_type", models.CharField(blank=True, max_length=150, verbose_name="نوع التربة المناسبة")),
                ("humidity_level", models.CharField(blank=True, max_length=150, verbose_name="درجة الرطوبة والحرارة")),
                ("care_instructions", models.TextField(blank=True, verbose_name="تعليمات العناية الكاملة")),
                ("product", models.OneToOneField(on_delete=django.db.models.deletion.CASCADE, related_name="care_info", to="catalog.product", verbose_name="المنتج")),
            ],
            options={
                "verbose_name": "معلومات العناية بالنبات",
                "verbose_name_plural": "معلومات العناية بالنباتات",
            },
        ),
        migrations.AddIndex(
            model_name="product",
            index=models.Index(fields=["is_active", "is_featured"], name="catalog_pro_is_acti_e6e001_idx"),
        ),
        migrations.AddIndex(
            model_name="product",
            index=models.Index(fields=["category", "is_active"], name="catalog_pro_categor_891fe8_idx"),
        ),
        migrations.AddIndex(
            model_name="product",
            index=models.Index(fields=["regular_price"], name="catalog_pro_regular_c5f8aa_idx"),
        ),
        migrations.AddConstraint(
            model_name="product",
            constraint=models.CheckConstraint(condition=models.Q(("discount_price__isnull", True), ("discount_price__lt", models.F("regular_price")), _connector="OR"), name="discount_price_less_than_regular"),
        ),
    ]
