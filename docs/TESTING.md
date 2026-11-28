# دليل الاختبارات والتحقق الأمني (Testing Guide)

## 1. تشغيل اختبارات الواجهة الخلفية (Django Tests)

يمكن تشغيل الاختبارات باستخدام PostgreSQL أو SQLite السريع أثناء التطوير:

```bash
cd backend
# مع PostgreSQL (بناءً على .env):
python manage.py test

# أو باستخدام SQLite في الذاكرة للتحقق السريع:
# PowerShell:
$env:DB_ENGINE="django.db.backends.sqlite3"; $env:DB_NAME=":memory:"; python manage.py test
# Bash:
DB_ENGINE=django.db.backends.sqlite3 DB_NAME=:memory: python manage.py test
```

### تغطية الاختبارات المشمولة:
1. **`accounts/tests.py`**:
   - تسجيل عميل جديد وإصدار JWT.
   - منع العملاء من الدخول عبر بوابة `/api/auth/admin/login/`.
   - التحقق من صلاحيات RBAC ومنع غير المديرين من الوصول لقائمة العملاء (`403 Forbidden`).
2. **`catalog/tests.py`**:
   - إضافة منتج من قِبل الإدارة وظهوره مباشرة في واجهة المتجر العام.
   - منع العملاء من إنشاء منتجات (`403 Forbidden`).
   - التحقق من قيد `discount_price < regular_price`.
3. **`orders/tests.py`**:
   - إضافة منتجات للسلة وإتمام الطلب بنظام الدفع عند الاستلام مع خصم المخزون ذرياً.
   - عزل طلبات العملاء (منع العميل من استعراض طلبات عميل آخر).
   - التأكد من عدم تزييف نجاح الدفع الإلكتروني عند غياب مفاتيح FawryPay.
   - التحقق من رفض إشعارات Webhook ذات التوقيع غير الصالح (`403`) وقبول التوقيع الصحيح SHA-256.
4. **`services/tests.py`**:
   - إرسال استفسار خدمة تنسيق حدائق من الواجهة العامة.

---

## 2. التحقق من بناء الواجهة الأمامية (TypeScript & Vite Build)

```bash
cd frontend
npm install
npx tsc -b
npm run build
```

---

## 3. قائمة التحقق اليدوي الشامل (End-to-End Verification)
1. افتح الصفحة الرئيسية `/` وتأكد من ظهور الهيرو بالاتجاه العربي RTL والـ 6 أقسام والمنتجات المميزة والخدمات.
2. أضف منتجاً من `/admin/products` ثم حدّث `/shop` للتأكد من ظهوره فوراً.
3. أضف منتجات للسلة، انتقل لصفحة `/checkout`، أتمم طلباً بـ COD، ثم تتبع الطلب في `/track-order`.
4. غيّر حالة الطلب من `/admin/orders` إلى `تم الشحن` وتأكد من تحديث الحالة في صفحة التتبع.
5. أرسل طلب خدمة من `/services` وتحقق من ظهوره في `/admin/services` تحت تبويب "طلبات العملاء".
