"""Seed realistic Arabic landscaping & plants data for development and testing."""

from datetime import timedelta
from decimal import Decimal
from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone

from accounts.models import Address, CustomerProfile, User
from catalog.models import Category, PlantCareInformation, Product, ProductImage, Review
from core.models import HomepageBanner, WebsiteSettings
from orders.models import Order, OrderItem, Payment
from services.models import ProjectGallery, Service, ServiceInquiry


class Command(BaseCommand):
    help = "Seed realistic Arabic landscaping store data (categories, products, services, orders, users)."

    @transaction.atomic
    def handle(self, *args, **options):
        self.stdout.write("بدء تهيئة البيانات التجريبية...")

        # 1. Website Settings
        WebsiteSettings.get_solo()

        # 2. Users (Admin + Customer)
        admin_user, created = User.objects.get_or_create(
            email="admin@murooj.com",
            defaults={
                "username": "admin@murooj.com",
                "full_name": "م. أحمد المنصور",
                "phone": "+201001234567",
                "role": User.Role.ADMIN,
                "is_staff": True,
                "is_superuser": True,
            },
        )
        if created:
            admin_user.set_password("Admin@123456")
            admin_user.save()

        customer_user, created = User.objects.get_or_create(
            email="customer@murooj.com",
            defaults={
                "username": "customer@murooj.com",
                "full_name": "سارة عبد الرحمن",
                "phone": "+201098765432",
                "role": User.Role.CUSTOMER,
            },
        )
        if created:
            customer_user.set_password("Customer@123456")
            customer_user.save()
            CustomerProfile.objects.get_or_create(
                user=customer_user,
                defaults={"phone": "+201098765432", "governorate": "القاهرة", "city": "القاهرة الجديدة"},
            )
            Address.objects.get_or_create(
                user=customer_user,
                full_name="سارة عبد الرحمن",
                phone="+201098765432",
                governorate="القاهرة",
                city="القاهرة الجديدة",
                full_address="التجمع الخامس، الحي الثالث، فيلا 18",
                is_default=True,
            )

        # 3. Categories (6 required categories)
        categories_data = [
            {
                "name": "نباتات داخلية",
                "slug": "indoor-plants",
                "description": "نباتات طبيعية تضفي الحيوية والهدوء على الغرف والمكاتب وتنقي الهواء.",
                "image_url": "https://images.unsplash.com/photo-1545241047-6083a3684587?auto=format&fit=crop&w=900&q=80",
                "display_order": 1,
            },
            {
                "name": "نباتات خارجية",
                "slug": "outdoor-plants",
                "description": "نباتات قوية تتحمل الشمس والأجواء الخارجية للحدائق والشرفات.",
                "image_url": "https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?auto=format&fit=crop&w=900&q=80",
                "display_order": 2,
            },
            {
                "name": "أشجار الزينة",
                "slug": "ornamental-trees",
                "description": "أشجار راقية تمنح الحدائق ظلالاً وجمالاً معمارياً طبيعياً.",
                "image_url": "https://images.unsplash.com/photo-1502082553048-f009c37129b9?auto=format&fit=crop&w=900&q=80",
                "display_order": 3,
            },
            {
                "name": "أشجار الفاكهة",
                "slug": "fruit-trees",
                "description": "شتلات وأشجار فاكهة مثمرة عالية الجودة للحدائق المنزلية والمزارع.",
                "image_url": "https://images.unsplash.com/photo-1591857177580-dc82b9ac4e1e?auto=format&fit=crop&w=900&q=80",
                "display_order": 4,
            },
            {
                "name": "نباتات مزهرة",
                "slug": "flowering-plants",
                "description": "زهور ونباتات عطرية بألوان مبهجة تزهر طوال المواسم.",
                "image_url": "https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=900&q=80",
                "display_order": 5,
            },
            {
                "name": "مستلزمات الحدائق",
                "slug": "gardening-supplies",
                "description": "أصص فخارية وحديثة، تربة زراعية، أسمدة عضوية، وأدوات تقليم احترافية.",
                "image_url": "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=900&q=80",
                "display_order": 6,
            },
        ]

        cat_map = {}
        for cdata in categories_data:
            cat, _ = Category.objects.update_or_create(
                slug=cdata["slug"],
                defaults=cdata,
            )
            cat_map[cdata["slug"]] = cat

        # 4. Products + Images + PlantCareInformation
        products_data = [
            {
                "slug": "monstera-deliciosa",
                "category": cat_map["indoor-plants"],
                "name": "نبات المونستيرا ديليسيوزا (القفص الصدري)",
                "description": "من أشهر النباتات الاستوائية الداخلية بأوراقها العريضة المثقبة الفاخرة. تضيف لمسة عصرية لأي غرفة معيشة أو مكتب، وتتميز بسهولة العناية بها.",
                "regular_price": Decimal("650.00"),
                "discount_price": Decimal("520.00"),
                "stock_quantity": 24,
                "product_type": Product.ProductType.INDOOR,
                "is_indoor": True,
                "is_outdoor": False,
                "is_featured": True,
                "images": [
                    "https://images.unsplash.com/photo-1614594975525-e45190c55d0b?auto=format&fit=crop&w=900&q=80",
                    "https://images.unsplash.com/photo-1637967886160-fd78dc3ce3f5?auto=format&fit=crop&w=900&q=80",
                ],
                "care": {
                    "plant_type": "نبات استوائي داخلي معمر",
                    "plant_size": "ارتفاع 70 - 90 سم مع أصيص سيراميك",
                    "sunlight_requirements": "إضاءة ساطعة غير مباشرة",
                    "watering_requirements": "مرة إلى مرتين أسبوعياً عند جفاف سطح التربة",
                    "soil_type": "تربة بيتموس جيدة التصريف مع بيرلايت",
                    "humidity_level": "رطوبة متوسطة (50% - 70%) ودرجة حرارة 18-28°م",
                    "care_instructions": "تجنب أشعة الشمس المباشرة الحارقة، وامسح الأوراق بقطعة قماش رطبة شهرياً للحفاظ على لمعانها.",
                },
            },
            {
                "slug": "ficus-lyrata",
                "category": cat_map["indoor-plants"],
                "name": "فيكس ليراتا (تين الكمان)",
                "description": "شجيرة داخلية راقية ذات أوراق كبيرة تشبه آلة الكمان، مثالية للزوايا المضيئة في الصالات والمكاتب التنفيذية.",
                "regular_price": Decimal("950.00"),
                "discount_price": None,
                "stock_quantity": 14,
                "product_type": Product.ProductType.INDOOR,
                "is_indoor": True,
                "is_outdoor": False,
                "is_featured": True,
                "images": [
                    "https://images.unsplash.com/photo-1597055181300-e3633a917c9c?auto=format&fit=crop&w=900&q=80",
                    "https://images.unsplash.com/photo-1545241047-6083a3684587?auto=format&fit=crop&w=900&q=80",
                ],
                "care": {
                    "plant_type": "شجيرة داخلية",
                    "plant_size": "ارتفاع 110 - 130 سم",
                    "sunlight_requirements": "ضوء طبيعي ساطع مرشح قرب نافذة",
                    "watering_requirements": "كل 7 أيام عند جفاف أعلى 5 سم من التربة",
                    "soil_type": "تربة خفيفة غنية بالمواد العضوية",
                    "humidity_level": "رطوبة معتدلة بعيداً عن تيارات التكييف المباشرة",
                    "care_instructions": "قم بتدوير الأصيص ربع دورة أسبوعياً لنمو متوازن باتجاه الضوء.",
                },
            },
            {
                "slug": "sansevieria-snake-plant",
                "category": cat_map["indoor-plants"],
                "name": "نبات جلد النمر (سانسيفيريا)",
                "description": "نبات داخلي شديد التحمل ومثالي للمبتدئين، يعمل على تنقية الهواء وإطلاق الأكسجين ليلاً.",
                "regular_price": Decimal("320.00"),
                "discount_price": Decimal("260.00"),
                "stock_quantity": 38,
                "product_type": Product.ProductType.INDOOR,
                "is_indoor": True,
                "is_outdoor": True,
                "is_featured": True,
                "images": [
                    "https://images.unsplash.com/photo-1593482892290-f54927ae1bb6?auto=format&fit=crop&w=900&q=80",
                ],
                "care": {
                    "plant_type": "نبات عصاري داخلي",
                    "plant_size": "ارتفاع 45 - 60 سم",
                    "sunlight_requirements": "يتحمل الإضاءة المنخفضة إلى الساطعة غير المباشرة",
                    "watering_requirements": "قليل جداً - كل 10 إلى 14 يوماً",
                    "soil_type": "تربة صباريات رملية جيدة التصريف",
                    "humidity_level": "يتحمل الأجواء الجافة والمكيفة",
                    "care_instructions": "أكثر سبب لتلفه هو الإفراط في الري؛ تأكد من جفاف التربة تماماً قبل الري.",
                },
            },
            {
                "slug": "areca-palm",
                "category": cat_map["indoor-plants"],
                "name": "نخيل الأريكا الاستوائي",
                "description": "نخيل زينة أنيق بأوراق ريشية كثيفة يمنح المساحات الداخلية والخارجية المظللة إحساساً بالمنتجعات الطبيعية.",
                "regular_price": Decimal("780.00"),
                "discount_price": None,
                "stock_quantity": 4,
                "product_type": Product.ProductType.INDOOR,
                "is_indoor": True,
                "is_outdoor": True,
                "is_featured": False,
                "images": [
                    "https://images.unsplash.com/photo-1509423350716-97f9360b4e09?auto=format&fit=crop&w=900&q=80",
                ],
                "care": {
                    "plant_type": "نخيل زينة",
                    "plant_size": "ارتفاع 100 - 120 سم",
                    "sunlight_requirements": "ضوء ساطع غير مباشر أو نصف ظل خارجي",
                    "watering_requirements": "مرتين أسبوعياً مع الحفاظ على رطوبة خفيفة",
                    "soil_type": "تربة خصبة جيدة التصريف",
                    "humidity_level": "يفضل الرش الخفيف برذاذ الماء صيفاً",
                    "care_instructions": "يسمد شهرياً بسماد متوازن خلال فصلي الربيع والصيف.",
                },
            },
            {
                "slug": "bougainvillea-climbing",
                "category": cat_map["outdoor-plants"],
                "name": "المجنونة (جهنمية مزهرة متسلقة)",
                "description": "نبات خارجي متسلق غزير الإزهار بألوان وردية وبنفسجية ساحرة، مثالي للأسوار والبرجولات والشرفات المشمسة.",
                "regular_price": Decimal("280.00"),
                "discount_price": Decimal("225.00"),
                "stock_quantity": 30,
                "product_type": Product.ProductType.OUTDOOR,
                "is_indoor": False,
                "is_outdoor": True,
                "is_featured": True,
                "images": [
                    "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=900&q=80",
                ],
                "care": {
                    "plant_type": "متسلق خارجي مزهر",
                    "plant_size": "ارتفاع 80 - 100 سم",
                    "sunlight_requirements": "شمس مباشرة لمدة 6 ساعات يومياً على الأقل",
                    "watering_requirements": "كل 3 أيام في الصيف وأسبوعياً في الشتاء",
                    "soil_type": "تربة حديقة جيدة الصرف",
                    "humidity_level": "يتحمل الحرارة العالية والجفاف",
                    "care_instructions": "التقليل المعتدل للري يحفز ظهور الأزهار بكثافة أكبر.",
                },
            },
            {
                "slug": "rosemary-outdoor-herb",
                "category": cat_map["outdoor-plants"],
                "name": "إكليل الجبل (روزماري عطري)",
                "description": "نبات عطري خارجي دائم الخضرة يجمع بين جمال الشكل والرائحة الزكية والاستخدام المطبخي.",
                "regular_price": Decimal("140.00"),
                "discount_price": None,
                "stock_quantity": 45,
                "product_type": Product.ProductType.OUTDOOR,
                "is_indoor": False,
                "is_outdoor": True,
                "is_featured": False,
                "images": [
                    "https://images.unsplash.com/photo-1515586000433-45406d8e6662?auto=format&fit=crop&w=900&q=80",
                ],
                "care": {
                    "plant_type": "نبات عطري معمر",
                    "plant_size": "ارتفاع 35 - 45 سم",
                    "sunlight_requirements": "شمس مباشرة كاملة",
                    "watering_requirements": "عند جفاف التربة - يتحمل الجفاف",
                    "soil_type": "تربة خفيفة رملية جيدة التصريف",
                    "humidity_level": "معتدل إلى جاف",
                    "care_instructions": "ينصح بتقليم الأطراف دورياً لتشجيع التفريع الكثيف.",
                },
            },
            {
                "slug": "olive-ornamental-tree",
                "category": cat_map["ornamental-trees"],
                "name": "شجرة زيتون زينة معمرة",
                "description": "شجرة زيتون متناسقة الجذع والأغصان تضفي طابعاً متوسطياً فاخراً على مداخل الفلل والحدائق.",
                "regular_price": Decimal("2400.00"),
                "discount_price": Decimal("2100.00"),
                "stock_quantity": 5,
                "product_type": Product.ProductType.ORNAMENTAL_TREE,
                "is_indoor": False,
                "is_outdoor": True,
                "is_featured": True,
                "images": [
                    "https://images.unsplash.com/photo-1502082553048-f009c37129b9?auto=format&fit=crop&w=900&q=80",
                ],
                "care": {
                    "plant_type": "شجرة زينة دائمة الخضرة",
                    "plant_size": "ارتفاع 180 - 220 سم",
                    "sunlight_requirements": "شمس مباشرة كاملة",
                    "watering_requirements": "معتدل - مرتين أسبوعياً في الصيف",
                    "soil_type": "تربة جيدة التصريف غير غدقة",
                    "humidity_level": "يتحمل المناخ الحار والجاف",
                    "care_instructions": "تقليم سنوي في أواخر الشتاء للحفاظ على الشكل الدائري الأنيق.",
                },
            },
            {
                "slug": "royal-poinciana-tree",
                "category": cat_map["ornamental-trees"],
                "name": "شجرة البونسيانا (ظل وأزهار حمراء)",
                "description": "شجرة ظل رائعة تمتاز بتاجها المظلي الواسع وأزهارها القرمزية الساحرة في فصل الصيف.",
                "regular_price": Decimal("1650.00"),
                "discount_price": None,
                "stock_quantity": 10,
                "product_type": Product.ProductType.ORNAMENTAL_TREE,
                "is_indoor": False,
                "is_outdoor": True,
                "is_featured": False,
                "images": [
                    "https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?auto=format&fit=crop&w=900&q=80",
                ],
                "care": {
                    "plant_type": "شجرة زينة وظل",
                    "plant_size": "ارتفاع 170 - 200 سم",
                    "sunlight_requirements": "شمس مباشرة",
                    "watering_requirements": "3 مرات أسبوعياً في فترة التأسيس",
                    "soil_type": "تربة طينية رملية خصبة",
                    "humidity_level": "يتحمل الحرارة العالية",
                    "care_instructions": "تُزرع على مسافة مناسبة من الأساسات لامتداد جذورها.",
                },
            },
            {
                "slug": "eureka-lemon-tree",
                "category": cat_map["fruit-trees"],
                "name": "شجرة ليمون بنزهير وأضاليا مثمرة",
                "description": "شتلة ليمون مطعمة ومزهرة جاهزة للإثمار في الحدائق المنزلية أو في أصص كبيرة على الأسطح والشرفات.",
                "regular_price": Decimal("580.00"),
                "discount_price": Decimal("490.00"),
                "stock_quantity": 18,
                "product_type": Product.ProductType.FRUIT_TREE,
                "is_indoor": False,
                "is_outdoor": True,
                "is_featured": True,
                "images": [
                    "https://images.unsplash.com/photo-1591857177580-dc82b9ac4e1e?auto=format&fit=crop&w=900&q=80",
                ],
                "care": {
                    "plant_type": "شجرة حمضيات مثمرة",
                    "plant_size": "ارتفاع 110 - 140 سم",
                    "sunlight_requirements": "شمس مباشرة 6 ساعات يومياً",
                    "watering_requirements": "منتظم دون تغريق التربة",
                    "soil_type": "تربة خصبة جيدة الصرف غنية بالحديد",
                    "humidity_level": "معتدل",
                    "care_instructions": "إضافة شيلات الحديد وسماد NPK المتوازن كل شهر في موسم النمو.",
                },
            },
            {
                "slug": "arabian-jasmine-full",
                "category": cat_map["flowering-plants"],
                "name": "ياسمين بلدي وفُل عطري",
                "description": "نبات الفُل والياسمين الأبيض ذو الرائحة الفواحة الأصيلة التي تملأ الحديقة والشرفة بعبق مميز مساءً.",
                "regular_price": Decimal("210.00"),
                "discount_price": None,
                "stock_quantity": 32,
                "product_type": Product.ProductType.FLOWERING,
                "is_indoor": False,
                "is_outdoor": True,
                "is_featured": True,
                "images": [
                    "https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=900&q=80",
                ],
                "care": {
                    "plant_type": "شجيرة مزهرة عطرية",
                    "plant_size": "ارتفاع 50 - 70 سم",
                    "sunlight_requirements": "شمس ساطعة إلى نصف ظل",
                    "watering_requirements": "مرتين إلى ثلاث مرات أسبوعياً صيفاً",
                    "soil_type": "تربة خليط بيتموس وطمي خصب",
                    "humidity_level": "معتدل",
                    "care_instructions": "إزالة الأزهار الذابلة باستمرار لتحفيز تفتح براعم جديدة.",
                },
            },
            {
                "slug": "ceramic-planter-set",
                "category": cat_map["gardening-supplies"],
                "name": "طقم أصص سيراميك فاخر (3 مقاسات)",
                "description": "طقم أصص زراعة عصري باللون الكريمي والأخضر المطفي مع فتحات تصريف وأطباق سفلية متناسقة.",
                "regular_price": Decimal("890.00"),
                "discount_price": Decimal("740.00"),
                "stock_quantity": 16,
                "product_type": Product.ProductType.GARDENING_SUPPLY,
                "is_indoor": True,
                "is_outdoor": True,
                "is_featured": False,
                "images": [
                    "https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=900&q=80",
                ],
                "care": {
                    "plant_type": "أصص ومستلزمات زراعة",
                    "plant_size": "أقطار: 18 سم، 24 سم، 32 سم",
                    "sunlight_requirements": "مقاوم لأشعة الشمس والماء",
                    "watering_requirements": "مزود بثقب تصريف وطبق حافظ للماء",
                    "soil_type": "مناسب لجميع أنواع التربة",
                    "humidity_level": "داخلي وخارجي",
                    "care_instructions": "يفضل وضع طبقة حصى خفيفة في القاع لضمان تصريف مثالي.",
                },
            },
            {
                "slug": "organic-potting-soil-25l",
                "category": cat_map["gardening-supplies"],
                "name": "تربة زراعية عضوية مخصبة (25 لتر)",
                "description": "خليط متوازن من البيتموس والبيرلايت والكمبوست العضوي المعقم، جاهز لزراعة النباتات الداخلية والخارجية.",
                "regular_price": Decimal("185.00"),
                "discount_price": None,
                "stock_quantity": 3,
                "product_type": Product.ProductType.GARDENING_SUPPLY,
                "is_indoor": True,
                "is_outdoor": True,
                "is_featured": False,
                "images": [
                    "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=900&q=80",
                ],
                "care": {
                    "plant_type": "تربة زراعية متكاملة",
                    "plant_size": "عبوة 25 لتر",
                    "sunlight_requirements": "تحفظ في مكان جاف بعيداً عن الشمس المباشرة قبل الاستخدام",
                    "watering_requirements": "قدرة ممتازة على الاحتفاظ بالرطوبة مع تهوية الجذور",
                    "soil_type": "بيتموس + بيرلايت + سماد عضوي",
                    "humidity_level": "معقمة وخالية من الحشائش",
                    "care_instructions": "تصلح لنقل وتدوير النباتات الداخلية والشرفات مباشرة.",
                },
            },
        ]

        created_products = []
        for idx, pdata in enumerate(products_data):
            care_dict = pdata.pop("care")
            img_urls = pdata.pop("images")
            product, _ = Product.objects.update_or_create(
                slug=pdata["slug"],
                defaults={**pdata, "sku": f"MRJ-{1001 + idx}"},
            )
            PlantCareInformation.objects.update_or_create(
                product=product, defaults=care_dict
            )
            if not product.images.exists():
                for img_i, url in enumerate(img_urls):
                    ProductImage.objects.create(
                        product=product,
                        image_url=url,
                        alt_text=product.name,
                        is_primary=(img_i == 0),
                        sort_order=img_i,
                    )
            created_products.append(product)

        # 5. Services (7 required services)
        services_data = [
            {
                "slug": "garden-design-landscaping",
                "name": "تصميم وتنسيق الحدائق",
                "short_description": "تصميم هندسي ثلاثي الأبعاد وتنفيذ متكامل للحدائق بأسلوب عصري وطبيعي.",
                "description": "نقدم خدمة تصميم وتنسيق الحدائق من الفكرة وحتى التنفيذ النهائي باستخدام أحدث برامج التصميم ثلاثي الأبعاد، مع مراعاة توزيع الإضاءة والممرات والمسطحات الخضراء.",
                "features": [
                    "معاينة ميدانية شاملة للموقع وأخذ القياسات",
                    "تصميم هندسي ثلاثي الأبعاد قبل بدء التنفيذ",
                    "اختيار نباتات ملائمة لمناخ الموقع وكمية الشمس",
                    "ضمان شامل على النباتات وشبكات العمل",
                ],
                "image_url": "https://images.unsplash.com/photo-1558904541-efa843a96f01?auto=format&fit=crop&w=1000&q=80",
                "display_order": 1,
            },
            {
                "slug": "home-gardens-landscaping",
                "name": "تنسيق الحدائق المنزلية",
                "short_description": "تحويل حدائق المنازل والفلل والأسطح إلى واحات استرخاء عائلية.",
                "description": "نصمم حدائق منزلية دافئة وعملية تناسب احتياجات الأسرة مع جلسات خارجية خشبية أو حجرية ومناطق لعب آمنة وإضاءة ليلية هادئة.",
                "features": [
                    "توريد وزراعة النجيل الطبيعي والصناعي عالي الجودة",
                    "تصميم جلسات خارجية وبرجولات خشبية",
                    "توزيع إضاءة حدائق موفرة للطاقة",
                    "تنسيق ممرات حجرية وشلالات مائية صغيرة",
                ],
                "image_url": "https://images.unsplash.com/photo-1598902108854-10e335adac99?auto=format&fit=crop&w=1000&q=80",
                "display_order": 2,
            },
            {
                "slug": "outdoor-spaces-design",
                "name": "تصميم المساحات الخارجية",
                "short_description": "تطوير الشرفات والروف وتراسات المقاهي والمجمعات السكنية.",
                "description": "استغلال أمثل للمساحات الخارجية الصغيرة والكبيرة عبر أحواض زراعة مدمجة ومظلات ونباتات متسلقة تمنحك الخصوصية والجمال.",
                "features": [
                    "حلول عزل وحماية للأسطح قبل الزراعة",
                    "أحواض زراعية مودرن من الخشب والفيبر جلاس",
                    "اختيار نباتات قليلة الحاجة للصيانة",
                ],
                "image_url": "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80",
                "display_order": 3,
            },
            {
                "slug": "irrigation-systems-installation",
                "name": "تركيب أنظمة الري",
                "short_description": "شبكات ري أوتوماتيكية بالتنقيط والرش لتوفير المياه والحفاظ على نضارة الحديقة.",
                "description": "تصميم وتركيب شبكات ري حديثة مبرمجة بتايمر ذكي يضبط كمية ومواعيد الري تلقائياً بما يناسب كل نوع من النباتات والمسطحات.",
                "features": [
                    "ري بالتنقيط للأشجار والشجيرات لتوفير حتى 50% من المياه",
                    "رشاشات أوتوماتيكية منبثقة للمسطحات الخضراء",
                    "لوحات تحكم ذكية تعمل تلقائياً حسب الموسم",
                ],
                "image_url": "https://images.unsplash.com/photo-1563514227147-6d2ff665a6a0?auto=format&fit=crop&w=1000&q=80",
                "display_order": 4,
            },
            {
                "slug": "garden-maintenance",
                "name": "صيانة الحدائق",
                "short_description": "عقود صيانة دورية شهرية وسنوية بإشراف مهندسين زراعيين متخصصين.",
                "description": "نحافظ على حديقتك مزدهرة طوال العام من خلال زيارات دورية تشمل قص النجيل، تقليم الأشجار، التسميد المتوازن، ومكافحة الآفات بأمان.",
                "features": [
                    "قص وتهذيب النجيل والأسوار النباتية",
                    "برنامج تسميد موسمي وعلاج اصفرار الأوراق",
                    "فحص وصيانة دورية لشبكة الري",
                    "مكافحة الآفات بمبيدات آمنة للأسرة والحيوانات الأليفة",
                ],
                "image_url": "https://images.unsplash.com/photo-1592150621744-aca64f48394a?auto=format&fit=crop&w=1000&q=80",
                "display_order": 5,
            },
            {
                "slug": "trees-and-plants-planting",
                "name": "زراعة الأشجار والنباتات",
                "short_description": "توريد وزراعة الأشجار الكبيرة والنخيل والنباتات المعمرة بمعدات متخصصة.",
                "description": "نوفر شتلات وأشجاراً منتقاة من مشاتلنا الخاصة مع تجهيز الحفر والتربة والأسمدة العضوية لضمان أعلى نسبة نجاح ونمو سريع.",
                "features": [
                    "نقل وزراعة احترافية دون إجهاد الجذور",
                    "تجهيز التربة بالكمبوست والمحسنات العضوية",
                    "تثبيت الأشجار الكبيرة بدعامات آمنة",
                ],
                "image_url": "https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&w=1000&q=80",
                "display_order": 6,
            },
            {
                "slug": "corporate-hotel-landscaping",
                "name": "تنسيق الحدائق للشركات والفنادق",
                "short_description": "حلول لاندسكيب فندقية وتجارية تعكس هوية مؤسستك وتجذب الزوار.",
                "description": "ننفذ مشاريع اللاندسكيب للمقرات الإدارية والفنادق والمنتجعات والمولات التجارية، سواء المساحات الخارجية أو الجدران الخضراء والنباتات الداخلية.",
                "features": [
                    "التزام صارم بالجداول الزمنية ومعايير السلامة",
                    "تنسيق مداخل الاستقبال والمكاتب بالنباتات الداخلية",
                    "عقود توريد وصيانة طويلة الأجل للشركات",
                ],
                "image_url": "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=1000&q=80",
                "display_order": 7,
            },
        ]

        service_objs = []
        for sdata in services_data:
            srv, _ = Service.objects.update_or_create(slug=sdata["slug"], defaults=sdata)
            service_objs.append(srv)

        # 6. Project Gallery (Previous Projects)
        if not ProjectGallery.objects.exists():
            projects = [
                {
                    "title": "تنسيق حديقة فيلا سكنية متكاملة",
                    "location": "التجمع الخامس، القاهرة الجديدة",
                    "category_label": "حدائق منزلية",
                    "description": "تنفيذ مسطح أخضر مع ممر حجري وبرجولة خشبية ونظام ري أوتوماتيكي بالكامل.",
                    "image_url": "https://images.unsplash.com/photo-1558904541-efa843a96f01?auto=format&fit=crop&w=1000&q=80",
                    "display_order": 1,
                },
                {
                    "title": "تطوير واجهة وحديقة مقر إداري",
                    "location": "الشيخ زايد، الجيزة",
                    "category_label": "شركات ومؤسسات",
                    "description": "زراعة أشجار الزيتون والنخيل وتنسيق المداخل بأحواض نباتات دائمة الخضرة.",
                    "image_url": "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=1000&q=80",
                    "display_order": 2,
                },
                {
                    "title": "تصميم روف جاردن بإطلالة بانورامية",
                    "location": "المعادي، القاهرة",
                    "category_label": "مساحات خارجية",
                    "description": "عزل كامل وتنفيذ جلسة عائلية محاطة بنباتات عطرية وإضاءة ليلية دافئة.",
                    "image_url": "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80",
                    "display_order": 3,
                },
                {
                    "title": "حديقة استوائية لمنتجع سياحي",
                    "location": "العين السخنة",
                    "category_label": "فنادق ومنتجعات",
                    "description": "تنسيق ممرات حمامات السباحة بأشجار البونسيانا ونباتات ساحلية مقاومة للملوحة.",
                    "image_url": "https://images.unsplash.com/photo-1598902108854-10e335adac99?auto=format&fit=crop&w=1000&q=80",
                    "display_order": 4,
                },
            ]
            for pr in projects:
                ProjectGallery.objects.create(**pr)

        # 7. Testimonials & Product Reviews
        if not Review.objects.filter(is_testimonial=True).exists():
            testimonials = [
                {
                    "author_name": "م. كريم الشاذلي",
                    "author_city": "القاهرة الجديدة",
                    "rating": 5,
                    "comment": "تجربة ممتازة في تنسيق حديقة الفيلا الخاصة بنا. الفريق ملتزم جداً والنباتات وصلت بصحة ممتازة مع متابعة مستمرة بعد التركيب.",
                    "is_testimonial": True,
                    "product": created_products[0],
                },
                {
                    "author_name": "د. ندى محمود",
                    "author_city": "الشيخ زايد",
                    "rating": 5,
                    "comment": "طلبت مجموعة نباتات داخلية مع أصص سيراميك، التغليف كان آمناً جداً والتوصيل سريع وتعليمات العناية المرفقة أفادتني كثيراً.",
                    "is_testimonial": True,
                    "product": created_products[1],
                },
                {
                    "author_name": "أ. طارق السعيد",
                    "author_city": "الإسكندرية",
                    "rating": 5,
                    "comment": "ركّبوا لنا نظام ري بالتنقيط في الحديقة، وفّر علينا وقتاً ومياهاً بشكل ملحوظ وأصبحت الحديقة خضراء طوال الصيف.",
                    "is_testimonial": True,
                    "product": created_products[6],
                },
            ]
            for rev in testimonials:
                Review.objects.create(**rev)

        # 8. Homepage Banners (Special Offers)
        if not HomepageBanner.objects.exists():
            HomepageBanner.objects.create(
                title="خصم يصل إلى 20% على باقة النباتات الداخلية",
                subtitle="جدد أجواء منزلك بنباتات تنقي الهواء مع توصيل آمن حتى باب المنزل.",
                badge_text="عرض الموسم",
                cta_text="تسوق العروض الآن",
                cta_link="/shop?on_sale=true",
                image_url="https://images.unsplash.com/photo-1463320898484-cdee8141c787?auto=format&fit=crop&w=1400&q=80",
                display_order=1,
            )
            HomepageBanner.objects.create(
                title="معاينة وتصميم مبدئي لحديقتك المنزلية",
                subtitle="احجز زيارة مهندس زراعي متخصص واحصل على خطة تنسيق متكاملة لحديقتك.",
                badge_text="خدمات اللاندسكيب",
                cta_text="اطلب الخدمة",
                cta_link="/services",
                image_url="https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=1400&q=80",
                display_order=2,
            )

        # 9. Sample Orders for Dashboard Analytics
        if not Order.objects.exists():
            now = timezone.now()
            sample_orders = [
                (0, Order.Status.DELIVERED, Order.PaymentMethod.COD, Order.PaymentStatus.PAID, [0, 2]),
                (1, Order.Status.SHIPPED, Order.PaymentMethod.COD, Order.PaymentStatus.PENDING, [1, 10]),
                (3, Order.Status.CONFIRMED, Order.PaymentMethod.COD, Order.PaymentStatus.PENDING, [4, 9]),
                (6, Order.Status.NEW, Order.PaymentMethod.COD, Order.PaymentStatus.PENDING, [6]),
            ]
            for days_ago, ord_status, pay_method, pay_status, prod_indices in sample_orders:
                subtotal = sum(created_products[i].effective_price for i in prod_indices)
                shipping = Decimal("0.00") if subtotal >= Decimal("1500.00") else Decimal("60.00")
                total = subtotal + shipping
                order = Order.objects.create(
                    user=customer_user,
                    full_name=customer_user.full_name,
                    phone=customer_user.phone,
                    email=customer_user.email,
                    governorate="القاهرة",
                    city="القاهرة الجديدة",
                    full_address="التجمع الخامس، الحي الثالث، فيلا 18",
                    subtotal=subtotal,
                    shipping_fee=shipping,
                    total_amount=total,
                    status=ord_status,
                    payment_method=pay_method,
                    payment_status=pay_status,
                )
                Order.objects.filter(pk=order.pk).update(created_at=now - timedelta(days=days_ago))
                for i in prod_indices:
                    prod = created_products[i]
                    img = prod.images.first()
                    OrderItem.objects.create(
                        order=order,
                        product=prod,
                        product_name=prod.name,
                        product_image=img.resolved_url if img else "",
                        unit_price=prod.effective_price,
                        quantity=1,
                        line_total=prod.effective_price,
                    )
                Payment.objects.create(
                    order=order,
                    method=pay_method,
                    amount=total,
                    status=Payment.Status.PAID if pay_status == Order.PaymentStatus.PAID else Payment.Status.PENDING,
                    merchant_ref_number=order.order_number,
                )

        # 10. Sample Service Inquiry
        if not ServiceInquiry.objects.exists():
            ServiceInquiry.objects.create(
                service=service_objs[0],
                service_type=service_objs[0].name,
                customer_name="محمد حسام الدين",
                phone="+201112223344",
                email="mhossam@example.com",
                location="الشيخ زايد - كمبوند الياسمين",
                project_description="حديقة فيلا بمساحة 180 متر مربع نحتاج لتصميمها مع تركيب شبكة ري أوتوماتيكية وزراعة أشجار فاكهة.",
                status=ServiceInquiry.Status.NEW,
            )

        self.stdout.write(self.style.SUCCESS("تمت تهيئة جميع البيانات التجريبية بنجاح!"))
        self.stdout.write("حساب الإدارة: admin@murooj.com / Admin@123456")
        self.stdout.write("حساب العميل: customer@murooj.com / Customer@123456")
