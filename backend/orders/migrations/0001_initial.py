from django.conf import settings
import django.core.validators
from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):

    initial = True

    dependencies = [
        ("catalog", "0001_initial"),
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]

    operations = [
        migrations.CreateModel(
            name="Cart",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("session_key", models.CharField(blank=True, db_index=True, max_length=120, null=True, unique=True, verbose_name="مفتاح الجلسة")),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("user", models.OneToOneField(blank=True, null=True, on_delete=django.db.models.deletion.CASCADE, related_name="cart", to=settings.AUTH_USER_MODEL, verbose_name="المستخدم")),
            ],
            options={
                "verbose_name": "سلة التسوق",
                "verbose_name_plural": "سلال التسوق",
            },
        ),
        migrations.CreateModel(
            name="Order",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("order_number", models.CharField(db_index=True, max_length=32, unique=True, verbose_name="رقم الطلب")),
                ("full_name", models.CharField(max_length=150, verbose_name="الاسم الكامل")),
                ("phone", models.CharField(db_index=True, max_length=25, verbose_name="رقم الهاتف")),
                ("email", models.EmailField(max_length=254, verbose_name="البريد الإلكتروني")),
                ("governorate", models.CharField(max_length=100, verbose_name="المحافظة")),
                ("city", models.CharField(max_length=100, verbose_name="المدينة")),
                ("full_address", models.TextField(verbose_name="العنوان التفصيلي")),
                ("notes", models.TextField(blank=True, verbose_name="ملاحظات إضافية")),
                ("subtotal", models.DecimalField(decimal_places=2, max_digits=12, verbose_name="المجموع الفرعي")),
                ("shipping_fee", models.DecimalField(decimal_places=2, max_digits=10, verbose_name="رسوم التوصيل")),
                ("total_amount", models.DecimalField(decimal_places=2, max_digits=12, verbose_name="الإجمالي النهائي")),
                ("currency", models.CharField(default="EGP", max_length=10, verbose_name="العملة")),
                ("status", models.CharField(choices=[("new", "طلب جديد"), ("under_review", "قيد المراجعة"), ("confirmed", "تم التأكيد"), ("preparing", "قيد التجهيز"), ("shipped", "تم الشحن"), ("delivered", "تم التسليم"), ("cancelled", "ملغي")], db_index=True, default="new", max_length=20, verbose_name="حالة الطلب")),
                ("payment_method", models.CharField(choices=[("cod", "الدفع عند الاستلام"), ("fawry", "الدفع الإلكتروني (فوري)")], default="cod", max_length=20, verbose_name="طريقة الدفع")),
                ("payment_status", models.CharField(choices=[("pending", "في انتظار الدفع"), ("paid", "تم الدفع"), ("failed", "فشل الدفع"), ("refunded", "مسترد")], db_index=True, default="pending", max_length=20, verbose_name="حالة الدفع")),
                ("created_at", models.DateTimeField(auto_now_add=True, db_index=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("user", models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.SET_NULL, related_name="orders", to=settings.AUTH_USER_MODEL, verbose_name="العميل")),
            ],
            options={
                "verbose_name": "طلب",
                "verbose_name_plural": "الطلبات",
                "ordering": ["-created_at"],
            },
        ),
        migrations.CreateModel(
            name="Payment",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("method", models.CharField(choices=[("cod", "الدفع عند الاستلام"), ("fawry", "الدفع الإلكتروني (فوري)")], default="cod", max_length=20, verbose_name="وسيلة الدفع")),
                ("amount", models.DecimalField(decimal_places=2, max_digits=12, verbose_name="المبلغ")),
                ("currency", models.CharField(default="EGP", max_length=10, verbose_name="العملة")),
                ("status", models.CharField(choices=[("initiated", "تم البدء"), ("pending", "في انتظار الدفع"), ("paid", "مدفوع"), ("failed", "فشل"), ("expired", "منتهي الصلاحية"), ("refunded", "مسترد")], db_index=True, default="pending", max_length=20, verbose_name="حالة المعاملة")),
                ("merchant_ref_number", models.CharField(db_index=True, max_length=64, unique=True, verbose_name="المرجع التجاري")),
                ("gateway_reference", models.CharField(blank=True, max_length=120, verbose_name="مرجع بوابة الدفع")),
                ("payment_url", models.URLField(blank=True, verbose_name="رابط الدفع")),
                ("gateway_response", models.JSONField(blank=True, default=dict, verbose_name="استجابة البوابة")),
                ("verified_at", models.DateTimeField(blank=True, null=True, verbose_name="تاريخ التحقق")),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("order", models.OneToOneField(on_delete=django.db.models.deletion.CASCADE, related_name="payment", to="orders.order", verbose_name="الطلب")),
            ],
            options={
                "verbose_name": "معاملة دفع",
                "verbose_name_plural": "معاملات الدفع",
                "ordering": ["-created_at"],
            },
        ),
        migrations.CreateModel(
            name="OrderItem",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("product_name", models.CharField(max_length=200, verbose_name="اسم المنتج")),
                ("product_image", models.URLField(blank=True, verbose_name="صورة المنتج")),
                ("unit_price", models.DecimalField(decimal_places=2, max_digits=10, verbose_name="سعر الوحدة")),
                ("quantity", models.PositiveIntegerField(validators=[django.core.validators.MinValueValidator(1)], verbose_name="الكمية")),
                ("line_total", models.DecimalField(decimal_places=2, max_digits=12, verbose_name="الإجمالي")),
                ("order", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="items", to="orders.order", verbose_name="الطلب")),
                ("product", models.ForeignKey(null=True, on_delete=django.db.models.deletion.SET_NULL, related_name="order_items", to="catalog.product", verbose_name="المنتج")),
            ],
            options={
                "verbose_name": "عنصر الطلب",
                "verbose_name_plural": "عناصر الطلب",
            },
        ),
        migrations.CreateModel(
            name="CartItem",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("quantity", models.PositiveIntegerField(default=1, validators=[django.core.validators.MinValueValidator(1)], verbose_name="الكمية")),
                ("added_at", models.DateTimeField(auto_now_add=True)),
                ("cart", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="items", to="orders.cart", verbose_name="السلة")),
                ("product", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="cart_items", to="catalog.product", verbose_name="المنتج")),
            ],
            options={
                "verbose_name": "عنصر السلة",
                "verbose_name_plural": "عناصر السلة",
            },
        ),
        migrations.AddIndex(
            model_name="order",
            index=models.Index(fields=["status", "created_at"], name="orders_orde_status_25e057_idx"),
        ),
        migrations.AddIndex(
            model_name="order",
            index=models.Index(fields=["order_number", "phone"], name="orders_orde_order_n_9b0c2e_idx"),
        ),
        migrations.AddConstraint(
            model_name="cartitem",
            constraint=models.UniqueConstraint(fields=("cart", "product"), name="unique_product_per_cart"),
        ),
    ]
