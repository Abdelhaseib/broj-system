import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CheckCircle2,
  Droplets,
  Leaf,
  Minus,
  Plus,
  Ruler,
  ShoppingCart,
  Sprout,
  Star,
  Sun,
  Thermometer,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api/endpoints";
import { extractErrorMessage } from "../api/client";
import { ProductCard } from "../components/common/ProductCard";
import { ErrorState, LoadingState } from "../components/common/States";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useSettings } from "../context/SettingsContext";

export function ProductDetailsPage() {
  const { slug } = useParams<{ slug: string }>();
  const { settings } = useSettings();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [activeImage, setActiveImage] = useState("");
  const [quantity, setQuantity] = useState(1);

  const [reviewForm, setReviewForm] = useState({
    author_name: user?.full_name || "",
    author_city: "",
    rating: 5,
    comment: "",
  });
  const [reviewStatus, setReviewStatus] = useState<string | null>(null);

  const {
    data: product,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["product-detail", slug],
    queryFn: () => api.getProductBySlug(slug || ""),
    enabled: Boolean(slug),
  });

  useEffect(() => {
    if (product) {
      setActiveImage(product.primary_image || product.images?.[0]?.url || "");
      setQuantity(1);
    }
  }, [product]);

  const reviewMutation = useMutation({
    mutationFn: api.createReview,
    onSuccess: () => {
      setReviewStatus("شكراً لك! تم إضافة تقييمك بنجاح.");
      setReviewForm((prev) => ({ ...prev, comment: "" }));
      queryClient.invalidateQueries({ queryKey: ["product-detail", slug] });
    },
    onError: (err) => {
      setReviewStatus(extractErrorMessage(err, "تعذر إرسال التقييم."));
    },
  });

  if (isLoading) return <LoadingState message="جاري تحميل تفاصيل المنتج..." />;
  if (isError || !product) return <ErrorState onRetry={() => refetch()} />;

  const fallbackImg =
    "https://images.unsplash.com/photo-1545241047-6083a3684587?auto=format&fit=crop&w=900&q=80";
  const gallery = product.images?.length
    ? product.images
    : [{ id: 0, url: fallbackImg, alt_text: product.name, is_primary: true, sort_order: 0 }];

  const care = product.care_info;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-2 text-xs font-semibold text-dark-text/65">
        <Link to="/" className="hover:text-forest">
          الرئيسية
        </Link>
        <span>/</span>
        <Link to="/shop" className="hover:text-forest">
          المتجر
        </Link>
        <span>/</span>
        <Link
          to={`/shop?category=${encodeURIComponent(product.category_slug)}`}
          className="hover:text-forest"
        >
          {product.category_name}
        </Link>
        <span>/</span>
        <span className="text-forest">{product.name}</span>
      </nav>

      {/* Main Product Section */}
      <div className="grid gap-10 lg:grid-cols-2">
        {/* Image Gallery */}
        <div className="space-y-4">
          <div className="aspect-[4/3] overflow-hidden rounded-3xl border border-forest/10 bg-white shadow-card">
            <img
              src={activeImage || fallbackImg}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          </div>
          {gallery.length > 1 && (
            <div className="flex flex-wrap gap-3">
              {gallery.map((img) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setActiveImage(img.url)}
                  className={`h-20 w-20 overflow-hidden rounded-xl border-2 transition ${
                    activeImage === img.url
                      ? "border-forest shadow-md"
                      : "border-transparent opacity-75 hover:opacity-100"
                  }`}
                >
                  <img
                    src={img.url}
                    alt={img.alt_text || product.name}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details & Add to Cart */}
        <div className="flex flex-col">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg bg-sage-light/45 px-3 py-1 text-xs font-bold text-forest">
              {product.category_name}
            </span>
            <span className="text-xs text-dark-text/55">كود: {product.sku}</span>
          </div>

          <h1 className="mt-3 text-2xl font-extrabold text-forest sm:text-3xl">
            {product.name}
          </h1>

          {/* Price */}
          <div className="mt-4 flex items-baseline gap-3">
            <span className="text-3xl font-extrabold text-forest">
              {Number(product.effective_price).toLocaleString("ar-EG")}{" "}
              {settings.currency_symbol}
            </span>
            {product.discount_price && (
              <>
                <span className="text-lg text-dark-text/45 line-through">
                  {Number(product.regular_price).toLocaleString("ar-EG")}{" "}
                  {settings.currency_symbol}
                </span>
                <span className="rounded-lg bg-red-100 px-2.5 py-0.5 text-xs font-bold text-red-700">
                  وفر {product.discount_percentage}%
                </span>
              </>
            )}
          </div>

          {/* Availability */}
          <div className="mt-4 flex items-center gap-2 text-sm font-semibold">
            {product.is_in_stock ? (
              <span className="inline-flex items-center gap-1.5 text-emerald-700">
                <CheckCircle2 className="h-4 w-4" />
                متوفر في المخزون ({product.stock_quantity} قطعة)
              </span>
            ) : (
              <span className="text-red-600">غير متوفر حالياً</span>
            )}
          </div>

          <p className="mt-5 leading-relaxed text-dark-text/80">{product.description}</p>

          {/* Quantity + Add to Cart */}
          <div className="mt-7 flex flex-wrap items-center gap-4 border-y border-forest/10 py-5">
            <div className="flex items-center gap-2 rounded-xl border border-forest/20 bg-white px-3 py-2">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="rounded-lg p-1 text-forest hover:bg-cream"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="min-w-[32px] text-center font-bold">{quantity}</span>
              <button
                type="button"
                onClick={() =>
                  setQuantity((q) => Math.min(product.stock_quantity || 1, q + 1))
                }
                className="rounded-lg p-1 text-forest hover:bg-cream"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={!product.is_in_stock}
              onClick={() => addToCart(product.id, quantity)}
              className="btn-primary flex-1 py-3.5 text-base"
            >
              <ShoppingCart className="h-5 w-5" />
              أضف إلى سلة التسوق
            </button>
          </div>

          {/* Plant Care Information */}
          {care && (
            <div className="mt-6 space-y-3 rounded-2xl border border-forest/10 bg-white p-5 shadow-card">
              <h2 className="flex items-center gap-2 text-base font-extrabold text-forest">
                <Sprout className="h-5 w-5 text-sage-dark" />
                معلومات النبات وتعليمات العناية
              </h2>
              <div className="grid gap-3 text-sm sm:grid-cols-2">
                {care.plant_type && (
                  <div className="flex items-start gap-2.5 rounded-xl bg-cream/60 p-3">
                    <Leaf className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
                    <div>
                      <span className="block text-xs text-dark-text/60">نوع النبات</span>
                      <span className="font-semibold">{care.plant_type}</span>
                    </div>
                  </div>
                )}
                {care.plant_size && (
                  <div className="flex items-start gap-2.5 rounded-xl bg-cream/60 p-3">
                    <Ruler className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
                    <div>
                      <span className="block text-xs text-dark-text/60">حجم النبات</span>
                      <span className="font-semibold">{care.plant_size}</span>
                    </div>
                  </div>
                )}
                {care.sunlight_requirements && (
                  <div className="flex items-start gap-2.5 rounded-xl bg-cream/60 p-3">
                    <Sun className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                    <div>
                      <span className="block text-xs text-dark-text/60">متطلبات الإضاءة</span>
                      <span className="font-semibold">{care.sunlight_requirements}</span>
                    </div>
                  </div>
                )}
                {care.watering_requirements && (
                  <div className="flex items-start gap-2.5 rounded-xl bg-cream/60 p-3">
                    <Droplets className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
                    <div>
                      <span className="block text-xs text-dark-text/60">متطلبات الري</span>
                      <span className="font-semibold">{care.watering_requirements}</span>
                    </div>
                  </div>
                )}
                {care.humidity_level && (
                  <div className="flex items-start gap-2.5 rounded-xl bg-cream/60 p-3 sm:col-span-2">
                    <Thermometer className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                    <div>
                      <span className="block text-xs text-dark-text/60">الرطوبة والتربة</span>
                      <span className="font-semibold">
                        {care.humidity_level} {care.soil_type ? `— ${care.soil_type}` : ""}
                      </span>
                    </div>
                  </div>
                )}
              </div>
              {care.care_instructions && (
                <p className="rounded-xl bg-sage-light/30 p-3.5 text-sm leading-relaxed text-forest-dark">
                  <strong className="ml-1">نصيحة العناية:</strong>
                  {care.care_instructions}
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Reviews Section */}
      <section className="mt-16 grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <h2 className="text-xl font-extrabold text-forest">
            تقييمات العملاء ({product.reviews?.length || 0})
          </h2>
          <div className="mt-4 space-y-4">
            {!product.reviews || product.reviews.length === 0 ? (
              <p className="rounded-2xl bg-white p-6 text-sm text-dark-text/65">
                لا توجد تقييمات لهذا المنتج بعد. كن أول من يشارك تجربته!
              </p>
            ) : (
              product.reviews.map((rev) => (
                <div key={rev.id} className="card-surface p-5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-forest">{rev.author_name}</span>
                    <div className="flex gap-1 text-amber-500">
                      {Array.from({ length: rev.rating }).map((_, idx) => (
                        <Star key={idx} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                  </div>
                  <p className="mt-2 text-sm text-dark-text/80">{rev.comment}</p>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="card-surface h-fit p-6">
          <h3 className="text-lg font-extrabold text-forest">أضف تقييمك</h3>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              reviewMutation.mutate({
                product: product.id,
                ...reviewForm,
              });
            }}
            className="mt-4 space-y-3"
          >
            <input
              type="text"
              required
              placeholder="الاسم"
              value={reviewForm.author_name}
              onChange={(e) =>
                setReviewForm((prev) => ({ ...prev, author_name: e.target.value }))
              }
              className="input-field text-sm"
            />
            <select
              value={reviewForm.rating}
              onChange={(e) =>
                setReviewForm((prev) => ({ ...prev, rating: Number(e.target.value) }))
              }
              className="input-field text-sm"
            >
              <option value={5}>5 نجوم - ممتاز</option>
              <option value={4}>4 نجوم - جيد جداً</option>
              <option value={3}>3 نجوم - جيد</option>
              <option value={2}>نجمتان - مقبول</option>
              <option value={1}>نجمة واحدة</option>
            </select>
            <textarea
              required
              rows={3}
              placeholder="شاركنا رأيك في جودة النبات..."
              value={reviewForm.comment}
              onChange={(e) =>
                setReviewForm((prev) => ({ ...prev, comment: e.target.value }))
              }
              className="input-field text-sm"
            />
            <button
              type="submit"
              disabled={reviewMutation.isPending}
              className="btn-primary w-full py-2.5 text-sm"
            >
              {reviewMutation.isPending ? "جاري الإرسال..." : "إرسال التقييم"}
            </button>
            {reviewStatus && (
              <p className="text-xs font-semibold text-forest">{reviewStatus}</p>
            )}
          </form>
        </div>
      </section>

      {/* Related Products */}
      {product.related_products && product.related_products.length > 0 && (
        <section className="mt-16">
          <h2 className="text-xl font-extrabold text-forest">منتجات مشابهة قد تعجبك</h2>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {product.related_products.map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
