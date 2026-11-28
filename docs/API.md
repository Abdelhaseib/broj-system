# توثيق واجهات برمجة التطبيقات (REST API Documentation)

الرابط الأساسي في بيئة التطوير: `http://localhost:8000/api`  
توثيق Swagger التفاعلي متاح على: `http://localhost:8000/api/docs/`

---

## 1. المصادقة والحسابات (`/api/auth/`)

| الطريقة | المسار | الصلاحية | الوصف |
|---|---|---|---|
| `POST` | `/api/auth/register/` | عام | تسجيل حساب عميل جديد وإرجاع JWT |
| `POST` | `/api/auth/login/` | عام | تسجيل دخول العميل أو الموظف |
| `POST` | `/api/auth/admin/login/` | عام | تسجيل دخول محصور للإدارة/الموظفين فقط |
| `POST` | `/api/auth/token/refresh/` | عام | تجديد رمز الوصول (`access`) |
| `POST` | `/api/auth/logout/` | مسجل | إبطال رمز التحديث (`refresh`) |
| `GET/PATCH` | `/api/auth/profile/` | مسجل | عرض وتحديث بيانات العميل |
| `CRUD` | `/api/auth/addresses/` | مسجل | إدارة عناوين التوصيل المحفوظة |
| `GET` | `/api/auth/admin/customers/` | Admin | قائمة العملاء وإحصائياتهم |
| `GET` | `/api/auth/admin/customers/{id}/orders/` | Admin | سجل طلبات عميل محدد |

---

## 2. الكتالوج والمنتجات (`/api/categories/`, `/api/products/`, `/api/reviews/`)

| الطريقة | المسار | الصلاحية | الوصف |
|---|---|---|---|
| `GET` | `/api/categories/` | عام | عرض التصنيفات النشطة (`?all=true` للإدارة) |
| `POST/PATCH/DELETE` | `/api/categories/` | Admin | إدارة التصنيفات ورفع صورها |
| `GET` | `/api/products/` | عام | عرض المنتجات مع البحث والتصفية والترتيب والتقسيم لصفحات |
| `GET` | `/api/products/by-slug/{slug}/` | عام | تفاصيل المنتج + معلومات العناية + التقييمات + منتجات مشابهة |
| `POST/PATCH/DELETE` | `/api/products/` | Admin | إضافة/تعديل/حذف منتج ورفع صور متعددة ومعلومات العناية |
| `DELETE` | `/api/products/{id}/images/{image_id}/` | Admin | حذف صورة من معرض المنتج |
| `POST` | `/api/products/{id}/images/{image_id}/set-primary/` | Admin | تعيين الصورة الرئيسية للمنتج |
| `GET/POST` | `/api/reviews/` | عام | عرض التقييمات (`?testimonials=true`) وإضافة تقييم |

### معاملات التصفية والبحث في `/api/products/`:
- `search`: بحث بالاسم أو الوصف أو الكود
- `category`: `slug` التصنيف
- `placement`: `indoor` أو `outdoor`
- `product_type`: `indoor`, `outdoor`, `ornamental_tree`, `fruit_tree`, `flowering`, `gardening_supply`
- `min_price`, `max_price`: نطاق السعر
- `is_featured`: `true`
- `on_sale`: `true`
- `ordering`: `-created_at`, `effective_sort_price`, `-effective_sort_price`
- `page`, `page_size`: ترقيم الصفحات

---

## 3. الخدمات والاستفسارات (`/api/services/`, `/api/service-inquiries/`)

| الطريقة | المسار | الصلاحية | الوصف |
|---|---|---|---|
| `GET` | `/api/services/` | عام | قائمة خدمات تنسيق الحدائق |
| `POST/PATCH/DELETE` | `/api/services/` | Admin | إدارة الخدمات |
| `POST` | `/api/service-inquiries/` | عام | إرسال طلب/استفسار خدمة مع إمكانية رفع صورة الموقع |
| `GET/PATCH` | `/api/service-inquiries/` | Admin | عرض طلبات الخدمات وتحديث حالتها |
| `GET` | `/api/projects-gallery/` | عام | معرض المشاريع السابقة |

---

## 4. سلة التسوق والطلبات والدفع (`/api/cart/`, `/api/checkout/`, `/api/orders/`, `/api/payments/`)

> ملاحظة: ترسل الواجهة الأمامية ترويسة `X-Cart-Session` لحفظ سلة الزوار وربطها تلقائياً عند تسجيل الدخول.

| الطريقة | المسار | الصلاحية | الوصف |
|---|---|---|---|
| `GET/DELETE` | `/api/cart/` | عام | عرض السلة وحساب الإجماليات أو تفريغها |
| `POST` | `/api/cart/add/` | عام | إضافة منتج للسلة (`product_id`, `quantity`) |
| `PATCH/DELETE` | `/api/cart/items/{item_id}/` | عام | تعديل كمية منتج أو حذفه من السلة |
| `POST` | `/api/checkout/` | عام | إنشاء الطلب، خصم المخزون ذرياً، وتهيئة COD أو FawryPay |
| `GET` | `/api/orders/my/` | مسجل | طلبات العميل الحالي فقط |
| `GET` | `/api/orders/track/?order_number=...&phone=...` | عام | تتبع حالة الطلب بالرقم والهاتف |
| `POST` | `/api/payments/fawry/webhook/` | بوابة فوري | استقبال تأكيد الدفع والتحقق من التوقيع SHA-256 |
| `POST` | `/api/payments/fawry/verify/` | عام | التحقق المباشر من حالة الدفع لدى فوري عند عودة العميل |
| `GET` | `/api/admin/orders/` | Admin | قائمة الطلبات مع التصفية بالتاريخ والحالة |
| `PATCH` | `/api/admin/orders/{id}/update-status/` | Admin | تحديث حالة الطلب وحالة الدفع |

---

## 5. إعدادات الموقع ولوحة التحكم (`/api/settings/`, `/api/admin/dashboard/`)

| الطريقة | المسار | الصلاحية | الوصف |
|---|---|---|---|
| `GET` | `/api/settings/` | عام | إعدادات الموقع، الهيرو، التوصيل، الدفع، والتواصل |
| `PATCH` | `/api/settings/` | Admin | تحديث الإعدادات ورفع الشعار وصورة الهيرو |
| `CRUD` | `/api/banners/` | عام (قراءة) / Admin (تعديل) | بانرات العروض الخاصة |
| `POST` | `/api/newsletter/subscribe/` | عام | الاشتراك في النشرة البريدية |
| `POST` | `/api/contact-messages/` | عام | إرسال رسالة تواصل |
| `GET` | `/api/admin/dashboard/` | Admin | مؤشرات الأداء، المبيعات، تنبيهات المخزون، والطلبات الأخيرة |
