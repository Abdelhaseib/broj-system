# دليل النشر والإنتاج (Deployment Guide)

## 1. إعداد بيئة الإنتاج (.env)

تأكد من تعيين القيم التالية قبل النشر على الخادم الفعلي:

```ini
DEBUG=False
SECRET_KEY=<مفتاح عشوائي قوي من 50+ محرفاً>
ALLOWED_HOSTS=yourdomain.com,www.yourdomain.com
CORS_ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
CSRF_TRUSTED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com

# PostgreSQL
DB_ENGINE=django.db.backends.postgresql
DB_NAME=murooj_prod
DB_USER=murooj_prod_user
DB_PASSWORD=<كلمة مرور قوية>
DB_HOST=<عنوان خادم PostgreSQL>
DB_PORT=5432

# Cloudinary لتخزين الصور بشكل دائم
USE_CLOUDINARY=True
CLOUDINARY_CLOUD_NAME=<cloud_name>
CLOUDINARY_API_KEY=<api_key>
CLOUDINARY_API_SECRET=<api_secret>

# بوابة الدفع فوري (FawryPay)
FAWRY_ENVIRONMENT=production
FAWRY_MERCHANT_CODE=<merchant_code>
FAWRY_SECURITY_KEY=<security_key>
FAWRY_BASE_URL=https://www.atfawry.com
FAWRY_CALLBACK_URL=https://yourdomain.com/api/payments/fawry/webhook/
FAWRY_RETURN_URL=https://yourdomain.com/checkout/payment-result
```

---

## 2. النشر باستخدام Docker Compose (موصى به)

1. ارفع المشروع إلى الخادم (VPS / Cloud VM).
2. أنشئ ملف `.env` في المجلد الجذري مع بيانات الإنتاج.
3. نفّذ:
   ```bash
   docker compose up -d --build
   ```
4. تأكد من وضع **Reverse Proxy (Nginx / Caddy / Cloudflare)** أمام المنفذ `80` لتفعيل HTTPS بشهادة SSL (Let's Encrypt).

---

## 3. تهيئة بوابة FawryPay

1. سجّل في بوابة التجار لدى **FawryPay** واحصل على `Merchant Code` و `Security Key` (لبيئة الاختبار Sandbox أو الإنتاج Production).
2. اضبط رابط الـ Webhook (Server-to-Server Notification) في لوحة التاجر لدى فوري ليشير إلى:
   `https://yourdomain.com/api/payments/fawry/webhook/`
3. يتحقق الخادم تلقائياً من توقيع `messageSignature` باستخدام خوارزمية SHA-256 قبل تحديث حالة الدفع إلى `paid`.

---

## 4. النسخ الاحتياطي والأمان
- فعّل النسخ الاحتياطي اليومي لقاعدة بيانات PostgreSQL (`pg_dump`).
- احتفظ بجميع مفاتيح الدفع والتخزين في متغيرات البيئة فقط ولا ترفع ملف `.env` إلى مستودع Git.
- غيّر كلمة مرور حساب المدير الافتراضي فوراً بعد أول تسجيل دخول.
