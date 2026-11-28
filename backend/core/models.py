"""WebsiteSettings, HomepageBanner, NewsletterSubscriber, and ContactMessage models."""

from decimal import Decimal
from django.core.validators import MinValueValidator
from django.db import models


class WebsiteSettings(models.Model):
    """Singleton settings controlling storefront branding, hero, contact, delivery, and payments."""

    company_name = models.CharField("اسم الشركة / المتجر", max_length=150, default="مروج لتنسيق الحدائق والنباتات")
    tagline = models.CharField("الشعار اللفظي", max_length=250, default="خبرة تمتد في عالم النباتات وتصميم الحدائق")
    logo = models.ImageField("الشعار", upload_to="branding/", blank=True, null=True)
    logo_url = models.URLField("رابط الشعار", blank=True)

    # Hero Section
    hero_headline = models.CharField("عنوان الهيرو الرئيسي", max_length=200, default="حوّل مساحتك إلى جنة خضراء")
    hero_description = models.TextField(
        "وصف الهيرو",
        default="نوفر لك أرقى تشكيلة من النباتات الداخلية والخارجية وأشجار الزينة والفاكهة، مع خدمات تصميم وتنسيق الحدائق بأعلى معايير الجودة والاحترافية.",
    )
    hero_image = models.ImageField("صورة الهيرو", upload_to="branding/", blank=True, null=True)
    hero_image_url = models.URLField(
        "رابط صورة الهيرو",
        blank=True,
        default="https://images.unsplash.com/photo-1558904541-efa843a96f01?auto=format&fit=crop&w=1800&q=80",
    )

    # About Us content
    about_intro = models.TextField(
        "تعريف بالشركة",
        default="شركة مروج هي منصة متكاملة متخصصة في بيع النباتات الطبيعية ومستلزمات الحدائق وتنفيذ مشاريع اللاندسكيب للمنازل والفلل والشركات والفنادق في جميع أنحاء مصر.",
    )
    about_vision = models.TextField(
        "رؤيتنا",
        default="أن نكون الخيار الأول والأكثر موثوقية لكل من يبحث عن مساحات خضراء مستدامة تجمع بين الجمال والراحة النفسية.",
    )
    about_mission = models.TextField(
        "رسالتنا",
        default="تقديم نباتات صحية منتقاة بعناية وتصاميم حدائق مبتكرة بأسعار مناسبة مع دعم مستمر للعناية بالنباتات.",
    )
    about_values = models.TextField(
        "قيمنا",
        default="الجودة، الأمانة، الابتكار في التصميم، الاستدامة البيئية، والالتزام بالمواعيد.",
    )
    about_experience_years = models.PositiveIntegerField("سنوات الخبرة", default=12)

    # Contact & Social
    phone = models.CharField("رقم الهاتف", max_length=30, default="+201001234567")
    whatsapp_number = models.CharField("رقم الواتساب", max_length=30, default="201001234567")
    email = models.EmailField("البريد الإلكتروني", default="info@murooj-gardens.com")
    address = models.CharField("العنوان", max_length=255, default="التجمع الخامس، القاهرة الجديدة، مصر")
    working_hours = models.CharField("ساعات العمل", max_length=150, default="يومياً من 9 صباحاً حتى 10 مساءً")
    google_maps_embed_url = models.URLField(
        "رابط خريطة جوجل",
        blank=True,
        default="https://www.google.com/maps?q=New+Cairo,Egypt&output=embed",
    )

    facebook_url = models.URLField("فيسبوك", blank=True, default="https://facebook.com")
    instagram_url = models.URLField("إنستغرام", blank=True, default="https://instagram.com")
    twitter_url = models.URLField("إكس / تويتر", blank=True, default="https://x.com")
    youtube_url = models.URLField("يوتيوب", blank=True, default="https://youtube.com")

    # Commerce Settings
    currency_code = models.CharField("رمز العملة", max_length=10, default="EGP")
    currency_symbol = models.CharField("اسم العملة بالعربية", max_length=20, default="ج.م")
    delivery_fee = models.DecimalField(
        "رسوم التوصيل",
        max_digits=10,
        decimal_places=2,
        default=Decimal("60.00"),
        validators=[MinValueValidator(Decimal("0.00"))],
    )
    free_delivery_threshold = models.DecimalField(
        "الحد الأدنى للتوصيل المجاني",
        max_digits=10,
        decimal_places=2,
        default=Decimal("1500.00"),
        validators=[MinValueValidator(Decimal("0.00"))],
    )
    enable_cod = models.BooleanField("تفعيل الدفع عند الاستلام", default=True)
    enable_fawry = models.BooleanField("تفعيل الدفع الإلكتروني (فوري)", default=True)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "إعدادات الموقع"
        verbose_name_plural = "إعدادات الموقع"

    @classmethod
    def get_solo(cls):
        obj, _ = cls.objects.get_or_create(pk=1)
        return obj

    def __str__(self):
        return self.company_name


class HomepageBanner(models.Model):
    """Promotional banners for Special Offers and Homepage highlights."""

    title = models.CharField("العنوان", max_length=160)
    subtitle = models.CharField("العنوان الفرعي", max_length=300, blank=True)
    badge_text = models.CharField("نص الشارة", max_length=80, blank=True)
    cta_text = models.CharField("نص الزر", max_length=80, default="تسوق العرض")
    cta_link = models.CharField("رابط الزر", max_length=200, default="/shop?on_sale=true")
    image = models.ImageField("الصورة", upload_to="banners/", blank=True, null=True)
    image_url = models.URLField("رابط صورة خارجي", blank=True)
    is_active = models.BooleanField("نشط", default=True)
    display_order = models.PositiveIntegerField("الترتيب", default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "بانر الصفحة الرئيسية"
        verbose_name_plural = "بانرات الصفحة الرئيسية"
        ordering = ["display_order", "-created_at"]

    def __str__(self):
        return self.title


class NewsletterSubscriber(models.Model):
    """Newsletter email subscription."""

    email = models.EmailField("البريد الإلكتروني", unique=True)
    is_active = models.BooleanField("نشط", default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "مشترك بالنشرة البريدية"
        verbose_name_plural = "مشتركو النشرة البريدية"
        ordering = ["-created_at"]

    def __str__(self):
        return self.email


class ContactMessage(models.Model):
    """Messages submitted from the Contact Us page."""

    name = models.CharField("الاسم", max_length=150)
    phone = models.CharField("رقم الهاتف", max_length=30, blank=True)
    email = models.EmailField("البريد الإلكتروني")
    subject = models.CharField("الموضوع", max_length=200)
    message = models.TextField("الرسالة")
    is_read = models.BooleanField("مقروءة", default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "رسالة تواصل"
        verbose_name_plural = "رسائل التواصل"
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.name} - {self.subject}"
