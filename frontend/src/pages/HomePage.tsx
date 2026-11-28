import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  Award,
  BadgeDollarSign,
  CheckCircle2,
  Leaf,
  Mail,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
} from "lucide-react";
import { Link } from "react-router-dom";
import { api } from "../api/endpoints";
import { extractErrorMessage } from "../api/client";
import { ProductCard } from "../components/common/ProductCard";
import { QuickViewModal } from "../components/common/QuickViewModal";
import { LoadingState } from "../components/common/States";
import { useSettings } from "../context/SettingsContext";
import type { Product } from "../types";

const WHY_CHOOSE_US = [
  {
    icon: Leaf,
    title: "جودة النباتات",
    desc: "نباتات صحية منتقاة بعناية من أفضل المشاتل وتُفحص قبل الشحن لضمان نضارتها.",
  },
  {
    icon: Award,
    title: "خبرة في تنسيق الحدائق",
    desc: "فريق من المهندسين الزراعيين ومصممي اللاندسكيب بخبرة طويلة في المشاريع السكنية والتجارية.",
  },
  {
    icon: BadgeDollarSign,
    title: "أسعار مناسبة",
    desc: "أسعار تنافسية مباشرة من المشتل مع عروض موسمية وباقات متكاملة تناسب كل ميزانية.",
  },
  {
    icon: Truck,
    title: "توصيل آمن",
    desc: "تغليف احترافي مخصص للنباتات يضمن وصولها سليمة إلى باب منزلك في جميع المحافظات.",
  },
];

export function HomePage() {
  const { settings } = useSettings();
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterMsg, setNewsletterMsg] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [subscribing, setSubscribing] = useState(false);

  const { data: categories = [], isLoading: loadingCats } = useQuery({
    queryKey: ["categories"],
    queryFn: () => api.getCategories(false),
  });

  const { data: featuredRes, isLoading: loadingProducts } = useQuery({
    queryKey: ["featured-products"],
    queryFn: () => api.getProducts({ is_featured: true, page_size: 8 }),
  });

  const { data: services = [] } = useQuery({
    queryKey: ["services"],
    queryFn: () => api.getServices(false),
  });

  const { data: testimonials = [] } = useQuery({
    queryKey: ["testimonials"],
    queryFn: api.getTestimonials,
  });

  const { data: banners = [] } = useQuery({
    queryKey: ["banners"],
    queryFn: () => api.getBanners(false),
  });

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubscribing(true);
    setNewsletterMsg(null);
    try {
      const res = await api.subscribeNewsletter(newsletterEmail.trim());
      setNewsletterMsg({ type: "success", text: res.message });
      setNewsletterEmail("");
    } catch (err) {
      setNewsletterMsg({
        type: "error",
        text: extractErrorMessage(err, "تعذر الاشتراك حالياً."),
      });
    } finally {
      setSubscribing(false);
    }
  };

  const featuredProducts = featuredRes?.results || [];

  return (
    <div>
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden bg-forest text-white">
        <div className="absolute inset-0">
          <img
            src={settings.display_hero_image}
            alt={settings.hero_headline}
            className="h-full w-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-l from-forest/95 via-forest/80 to-forest/45" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8 lg:py-32">
          <div className="max-w-2xl animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-xs font-semibold text-sage backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5" />
              نباتات طبيعية وتنسيق حدائق احترافي
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-tight sm:text-5xl lg:text-6xl">
              {settings.hero_headline || "حوّل مساحتك إلى جنة خضراء"}
            </h1>
            <p className="mt-5 text-base leading-relaxed text-white/85 sm:text-lg">
              {settings.hero_description}
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 rounded-xl bg-sage px-7 py-3.5 text-base font-bold text-forest-dark shadow-lg transition hover:bg-white"
              >
                تسوق النباتات
                <ArrowLeft className="h-5 w-5" />
              </Link>
              <Link
                to="/services"
                className="inline-flex items-center gap-2 rounded-xl border border-white/35 bg-white/10 px-7 py-3.5 text-base font-bold text-white backdrop-blur-sm transition hover:bg-white/20"
              >
                اكتشف خدماتنا
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Featured Categories */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-sm font-bold text-sage-dark">تشكيلة متنوعة</span>
            <h2 className="mt-1 text-2xl font-extrabold text-forest sm:text-3xl">
              تسوق حسب القسم
            </h2>
          </div>
          <Link to="/shop" className="text-sm font-bold text-forest hover:underline">
            عرض كل المنتجات ←
          </Link>
        </div>

        {loadingCats ? (
          <LoadingState message="جاري تحميل الأقسام..." />
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/shop?category=${encodeURIComponent(cat.slug)}`}
                className="group card-surface overflow-hidden text-center transition duration-300 hover:-translate-y-1 hover:shadow-soft"
              >
                <div className="aspect-square overflow-hidden bg-cream-dark">
                  <img
                    src={
                      cat.display_image ||
                      "https://images.unsplash.com/photo-1545241047-6083a3684587?auto=format&fit=crop&w=600&q=80"
                    }
                    alt={cat.name}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                    loading="lazy"
                  />
                </div>
                <div className="p-3.5">
                  <h3 className="text-sm font-extrabold text-forest">{cat.name}</h3>
                  <p className="mt-0.5 text-xs text-dark-text/60">
                    {cat.products_count} منتج
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* 3. Featured Products */}
      <section className="bg-white/70 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-sm font-bold text-sage-dark">اختياراتنا المميزة</span>
              <h2 className="mt-1 text-2xl font-extrabold text-forest sm:text-3xl">
                منتجات مميزة لحديقتك ومنزلك
              </h2>
            </div>
            <Link to="/shop" className="btn-secondary py-2 text-sm">
              تصفح المتجر بالكامل
            </Link>
          </div>

          {loadingProducts ? (
            <LoadingState message="جاري تحميل المنتجات المميزة..." />
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onQuickView={setQuickViewProduct}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. Special Offers Banners */}
      {banners.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-8">
            <span className="text-sm font-bold text-sage-dark">لا تفوت الفرصة</span>
            <h2 className="mt-1 text-2xl font-extrabold text-forest sm:text-3xl">
              عروض خاصة وباقات مميزة
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {banners.map((banner) => (
              <div
                key={banner.id}
                className="relative overflow-hidden rounded-3xl bg-forest text-white shadow-soft"
              >
                <img
                  src={
                    banner.display_image ||
                    "https://images.unsplash.com/photo-1463320898484-cdee8141c787?auto=format&fit=crop&w=1000&q=80"
                  }
                  alt={banner.title}
                  className="absolute inset-0 h-full w-full object-cover opacity-35"
                />
                <div className="relative flex h-full flex-col justify-between p-8 sm:p-10">
                  <div>
                    {banner.badge_text && (
                      <span className="inline-block rounded-full bg-sage px-3 py-1 text-xs font-bold text-forest-dark">
                        {banner.badge_text}
                      </span>
                    )}
                    <h3 className="mt-4 text-2xl font-extrabold">{banner.title}</h3>
                    <p className="mt-2 max-w-md text-sm text-white/85">
                      {banner.subtitle}
                    </p>
                  </div>
                  <div className="mt-6">
                    <Link
                      to={banner.cta_link || "/shop"}
                      className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-forest transition hover:bg-sage-light"
                    >
                      {banner.cta_text || "تسوق الآن"}
                      <ArrowLeft className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 5. Landscaping Services Section */}
      <section className="bg-forest/5 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-sm font-bold text-sage-dark">حلول هندسية وزراعية</span>
              <h2 className="mt-1 text-2xl font-extrabold text-forest sm:text-3xl">
                خدمات تصميم وتنسيق الحدائق
              </h2>
            </div>
            <Link to="/services" className="btn-primary py-2.5 text-sm">
              استعرض جميع الخدمات
            </Link>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {services.slice(0, 3).map((srv) => (
              <div
                key={srv.id}
                className="card-surface flex flex-col overflow-hidden transition hover:-translate-y-1 hover:shadow-soft"
              >
                <div className="aspect-[16/10] overflow-hidden bg-cream-dark">
                  <img
                    src={
                      srv.display_image ||
                      "https://images.unsplash.com/photo-1558904541-efa843a96f01?auto=format&fit=crop&w=900&q=80"
                    }
                    alt={srv.name}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="text-lg font-extrabold text-forest">{srv.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-dark-text/75">
                    {srv.short_description || srv.description}
                  </p>
                  <Link
                    to={`/services?service=${encodeURIComponent(srv.name)}`}
                    className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-bold text-forest hover:text-sage-dark"
                  >
                    اطلب الخدمة الآن
                    <ArrowLeft className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Why Choose Us */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-sm font-bold text-sage-dark">لماذا تختارنا؟</span>
          <h2 className="mt-1 text-2xl font-extrabold text-forest sm:text-3xl">
            التزامنا بالجودة والطبيعة في كل تفصيل
          </h2>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {WHY_CHOOSE_US.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="card-surface p-6 text-center transition hover:shadow-soft"
              >
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-sage-light/45 text-forest">
                  <Icon className="h-7 w-7" />
                </div>
                <h3 className="mt-4 text-lg font-extrabold text-forest">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-dark-text/75">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 7. Customer Testimonials */}
      {testimonials.length > 0 && (
        <section className="bg-white/75 py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <span className="text-sm font-bold text-sage-dark">ثقة عملائنا</span>
              <h2 className="mt-1 text-2xl font-extrabold text-forest sm:text-3xl">
                ماذا يقول عملاؤنا عن تجربتهم؟
              </h2>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {testimonials.map((t) => (
                <div key={t.id} className="card-surface flex flex-col justify-between p-6">
                  <div>
                    <div className="flex gap-1 text-amber-500">
                      {Array.from({ length: t.rating }).map((_, idx) => (
                        <Star key={idx} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                    <p className="mt-4 text-sm leading-relaxed text-dark-text/85">
                      "{t.comment}"
                    </p>
                  </div>
                  <div className="mt-6 flex items-center gap-3 border-t border-forest/10 pt-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-forest text-sm font-bold text-white">
                      {t.author_name.slice(0, 1)}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-forest">{t.author_name}</p>
                      {t.author_city && (
                        <p className="text-xs text-dark-text/60">{t.author_city}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 8. Newsletter Subscription */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-forest px-6 py-12 text-center text-white shadow-soft sm:px-12">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15">
            <Mail className="h-6 w-6 text-sage" />
          </div>
          <h2 className="mt-4 text-2xl font-extrabold sm:text-3xl">
            اشترك في نشرتنا البريدية
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-white/80">
            احصل على نصائح أسبوعية للعناية بالنباتات وعروض حصرية على النباتات ومستلزمات الحدائق.
          </p>

          <form
            onSubmit={handleSubscribe}
            className="mx-auto mt-6 flex max-w-md flex-col gap-3 sm:flex-row"
          >
            <input
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="أدخل بريدك الإلكتروني..."
              className="flex-1 rounded-xl border border-white/20 bg-white px-4 py-3 text-sm text-dark-text focus:outline-none"
            />
            <button
              type="submit"
              disabled={subscribing}
              className="rounded-xl bg-sage px-6 py-3 text-sm font-bold text-forest-dark transition hover:bg-white disabled:opacity-60"
            >
              {subscribing ? "جاري الاشتراك..." : "اشترك الآن"}
            </button>
          </form>

          {newsletterMsg && (
            <p
              className={`mt-4 inline-flex items-center gap-1.5 text-sm font-medium ${
                newsletterMsg.type === "success" ? "text-sage-light" : "text-red-300"
              }`}
            >
              {newsletterMsg.type === "success" && <CheckCircle2 className="h-4 w-4" />}
              {newsletterMsg.text}
            </p>
          )}
        </div>
      </section>

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
}
