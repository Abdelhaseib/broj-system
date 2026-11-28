# مروج لتنسيق الحدائق والنباتات — منصة التجارة الإلكترونية واللاندسكيب

منصة تجارة إلكترونية عربية متكاملة (RTL) متخصصة في بيع النباتات الداخلية والخارجية، أشجار الزينة والفاكهة، مستلزمات الحدائق، وتقديم خدمات تصميم وتنسيق الحدائق مع لوحة تحكم إدارية آمنة.

---

## المعمارية والتقنيات المستخدمة

### الواجهة الأمامية (`frontend/`)
- **React 18 + TypeScript + Vite**
- **Tailwind CSS** (تصميم عربي RTL بألوان مستوحاة من الطبيعة: `#234B36`, `#8BAF76`, `#F7F5EC`, `#FFFFFF`, `#26352B` وخطوط `Cairo` و `Tajawal`)
- **React Router DOM v6**
- **Axios** مع JWT Refresh Interceptor ودعم جلسة سلة التسوق (`X-Cart-Session`)
- **TanStack React Query**

### الواجهة الخلفية (`backend/`)
- **Python + Django 5.1 + Django REST Framework**
- **PostgreSQL** قاعدة البيانات الدائمة
- **SimpleJWT** للمصادقة والتحكم بالصلاحيات (RBAC)
- **Cloudinary** (اختياري عبر `USE_CLOUDINARY=True` لتخزين الصور سحابياً)
- **FawryPay Integration** (تهيئة جلسة الدفع الإلكتروني والتحقق من الـ Webhook والتوقيع الرقمي SHA-256 من جهة الخادم)

---

## هيكل المجلدات

```text
├── .env.example
├── docker-compose.yml
├── README.md
├── docs/
│   ├── API.md
│   ├── TESTING.md
│   └── DEPLOYMENT.md
├── backend/
│   ├── manage.py
│   ├── requirements.txt
│   ├── Dockerfile
│   ├── config/              # settings, urls, permissions, pagination, exceptions
│   ├── accounts/            # User, CustomerProfile, Address, Auth & Admin Customers
│   ├── catalog/             # Category, Product, ProductImage, PlantCareInformation, Review
│   ├── services/            # Service, ServiceInquiry, ProjectGallery
│   ├── orders/              # Cart, CartItem, Order, OrderItem, Payment, FawryPayService
│   └── core/                # WebsiteSettings, HomepageBanner, Contact, Newsletter, Dashboard KPIs, seed_data
└── frontend/
    ├── index.html
    ├── package.json
    ├── Dockerfile
    ├── nginx.conf
    └── src/
        ├── api/             # Axios client & typed endpoints
        ├── context/         # Auth, Cart, Settings, Wishlist
        ├── components/      # Layout, Navbar, Footer, CartDrawer, ProductCard, QuickView
        └── pages/
            ├── HomePage.tsx, ShopPage.tsx, ProductDetailsPage.tsx
            ├── ServicesPage.tsx, CartPage.tsx, CheckoutPage.tsx
            ├── OrderConfirmationPage.tsx, OrderTrackingPage.tsx
            ├── AboutPage.tsx, ContactPage.tsx, AuthPages.tsx
            └── admin/       # AdminOverview, Products, Categories, Services, Orders, Customers, Settings
```

---

## تعليمات التشغيل والتثبيت المحلي (Setup & Installation)

### 1. المتطلبات المسبقة
- Python 3.11+
- Node.js 20+
- PostgreSQL 15+

### 2. إعداد قاعدة البيانات ومتغيرات البيئة
1. انسخ ملف البيئة:
   ```bash
   cp .env.example backend/.env
   cp frontend/.env.example frontend/.env
   ```
2. أنشئ قاعدة بيانات PostgreSQL:
   ```sql
   CREATE DATABASE murooj_db;
   CREATE USER murooj_user WITH PASSWORD 'murooj_secure_password';
   GRANT ALL PRIVILEGES ON DATABASE murooj_db TO murooj_user;
   ```

### 3. تشغيل الخادم الخلفي (Django)
```bash
cd backend
python -m venv venv
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

pip install -r requirements.txt
python manage.py migrate
python manage.py seed_data
python manage.py runserver
```

### 4. تشغيل الواجهة الأمامية (React)
```bash
cd frontend
npm install
npm run dev
```

### 5. بيانات الدخول التجريبية (بعد تشغيل `seed_data`)
- **لوحة تحكم الإدارة** (`/admin/login`):
  - البريد الإلكتروني: `admin@murooj.com`
  - كلمة المرور: `Admin@123456`
- **حساب عميل تجريبي** (`/login`):
  - البريد الإلكتروني: `customer@murooj.com`
  - كلمة المرور: `Customer@123456`

### 6. التشغيل السريع باستخدام Docker
```bash
cp .env.example .env
docker compose up --build
```
سيعمل الموقع على `http://localhost` والخادم الخلفي على `http://localhost:8000`.
