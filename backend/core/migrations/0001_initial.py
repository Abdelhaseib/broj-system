from decimal import Decimal
import django.core.validators
from django.db import migrations, models


class Migration(migrations.Migration):

    initial = True

    dependencies = []

    operations = [
        migrations.CreateModel(
            name="ContactMessage",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("name", models.CharField(max_length=150, verbose_name="الاسم")),
                ("phone", models.CharField(blank=True, max_length=30, verbose_name="رقم الهاتف")),
                ("email", models.EmailField(max_length=254, verbose_name="البريد الإلكتروني")),
                ("subject", models.CharField(max_length=200, verbose_name="الموضوع")),
                ("message", models.TextField(verbose_name="الرسالة")),
                ("is_read", models.BooleanField(default=False, verbose_name="مقروءة")),
                ("created_at", models.DateTimeField(auto_now_add=True)),
            ],
            options={
                "verbose_name": "رسالة تواصل",
                "verbose_name_plural": "رسائل التواصل",
                "ordering": ["-created_at"],
            },
        ),
        migrations.CreateModel(
            name="HomepageBanner",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("title", models.CharField(max_length=160, verbose_name="العنوان")),
                ("subtitle", models.CharField(blank=True, max_length=300, verbose_name="العنوان الفرعي")),
                ("badge_text", models.CharField(blank=True, max_length=80, verbose_name="نص الشارة")),
                ("cta_text", models.CharField(default="تسوق العرض", max_length=80, verbose_name="نص الزر")),
                ("cta_link", models.CharField(default="/shop?on_sale=true", max_length=200, verbose_name="رابط الزر")),
                ("image", models.ImageField(blank=True, null=True, upload_to="banners/", verbose_name="الصورة")),
                ("image_url", models.URLField(blank=True, verbose_name="رابط صورة خارجي")),
                ("is_active", models.BooleanField(default=True, verbose_name="نشط")),
                ("display_order", models.PositiveIntegerField(default=0, verbose_name="الترتيب")),
                ("created_at", models.DateTimeField(auto_now_add=True)),
            ],
            options={
                "verbose_name": "بانر الصفحة الرئيسية",
                "verbose_name_plural": "بانرات الصفحة الرئيسية",
                "ordering": ["display_order", "-created_at"],
            },
        ),
        migrations.CreateModel(
            name="NewsletterSubscriber",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("email", models.EmailField(max_length=254, unique=True, verbose_name="البريد الإلكتروني")),
                ("is_active", models.BooleanField(default=True, verbose_name="نشط")),
                ("created_at", models.DateTimeField(auto_now_add=True)),
            ],
            options={
                "verbose_name": "مشترك بالنشرة البريدية",
                "verbose_name_plural": "مشتركو النشرة البريدية",
                "ordering": ["-created_at"],
            },
        ),
        migrations.CreateModel(
            name="WebsiteSettings",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("company_name", models.CharField(default="مروج لتنسيق الحدائق والنباتات", max_length=150, verbose_name="اسم الشركة / المتجر")),
                ("tagline", models.CharField(default="خبرة تمتد في عالم النباتات وتصميم الحدائق", max_length=250, verbose_name="الشعار اللفظي")),
                ("logo", models.ImageField(blank=True, null=True, upload_to="branding/", verbose_name="الشعار")),
                ("logo_url", models.URLField(blank=True, verbose_name="رابط الشعار")),
                ("hero_headline", models.CharField(default="حوّل مساحتك إلى جنة خضراء", max_length=200, verbose_name="عنوان الهيرو الرئيسي")),
                ("hero_description", models.TextField(default="نوفر لك أرقى تشكيلة من النباتات الداخلية والخارجية وأشجار الزينة والفاكهة، مع خدمات تصميم وتنسيق الحدائق بأعلى معايير الجودة والاحترافية.", verbose_name="وصف الهيرو")),
                ("hero_image", models.ImageField(blank=True, null=True, upload_to="branding/", verbose_name="صورة الهيرو")),
                ("hero_image_url", models.URLField(blank=True, default="https://images.unsplash.com/photo-1558904541-efa843a96f01?auto=format&fit=crop&w=1800&q=80", verbose_name="رابط صورة الهيرو")),
                ("about_intro", models.TextField(default="شركة مروج هي منصة متكاملة متخصصة في بيع النباتات الطبيعية ومستلزمات الحدائق وتنفيذ مشاريع اللاندسكيب للمنازل والفلل والشركات والفنادق في جميع أنحاء مصر.", verbose_name="تعريف بالشركة")),
                ("about_vision", models.TextField(default="أن نكون الخيار الأول والأكثر موثوقية لكل من يبحث عن مساحات خضراء مستدامة تجمع بين الجمال والراحة النفسية.", verbose_name="رؤيتنا")),
                ("about_mission", models.TextField(default="تقديم نباتات صحية منتقاة بعناية وتصاميم حدائق مبتكرة بأسعار مناسبة مع دعم مستمر للعناية بالنباتات.", verbose_name="رسالتنا")),
                ("about_values", models.TextField(default="الجودة، الأمانة، الابتكار في التصميم، الاستدامة البيئية، والالتزام بالمواعيد.", verbose_name="قيمنا")),
                ("about_experience_years", models.PositiveIntegerField(default=12, verbose_name="سنوات الخبرة")),
                ("phone", models.CharField(default="+201001234567", max_length=30, verbose_name="رقم الهاتف")),
                ("whatsapp_number", models.CharField(default="201001234567", max_length=30, verbose_name="رقم الواتساب")),
                ("email", models.EmailField(default="info@murooj-gardens.com", max_length=254, verbose_name="البريد الإلكتروني")),
                ("address", models.CharField(default="التجمع الخامس، القاهرة الجديدة، مصر", max_length=255, verbose_name="العنوان")),
                ("working_hours", models.CharField(default="يومياً من 9 صباحاً حتى 10 مساءً", max_length=150, verbose_name="ساعات العمل")),
                ("google_maps_embed_url", models.URLField(blank=True, default="https://www.google.com/maps?q=New+Cairo,Egypt&output=embed", verbose_name="رابط خريطة جوجل")),
                ("facebook_url", models.URLField(blank=True, default="https://facebook.com", verbose_name="فيسبوك")),
                ("instagram_url", models.URLField(blank=True, default="https://instagram.com", verbose_name="إنستغرام")),
                ("twitter_url", models.URLField(blank=True, default="https://x.com", verbose_name="إكس / تويتر")),
                ("youtube_url", models.URLField(blank=True, default="https://youtube.com", verbose_name="يوتيوب")),
                ("currency_code", models.CharField(default="EGP", max_length=10, verbose_name="رمز العملة")),
                ("currency_symbol", models.CharField(default="ج.م", max_length=20, verbose_name="اسم العملة بالعربية")),
                ("delivery_fee", models.DecimalField(decimal_places=2, default=Decimal("60.00"), max_digits=10, validators=[django.core.validators.MinValueValidator(Decimal("0.00"))], verbose_name="رسوم التوصيل")),
                ("free_delivery_threshold", models.DecimalField(decimal_places=2, default=Decimal("1500.00"), max_digits=10, validators=[django.core.validators.MinValueValidator(Decimal("0.00"))], verbose_name="الحد الأدنى للتوصيل المجاني")),
                ("enable_cod", models.BooleanField(default=True, verbose_name="تفعيل الدفع عند الاستلام")),
                ("enable_fawry", models.BooleanField(default=True, verbose_name="تفعيل الدفع الإلكتروني (فوري)")),
                ("updated_at", models.DateTimeField(auto_now=True)),
            ],
            options={
                "verbose_name": "إعدادات الموقع",
                "verbose_name_plural": "إعدادات الموقع",
            },
        ),
    ]
