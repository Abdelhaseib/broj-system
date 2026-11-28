import { ArrowLeft, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { EmptyState, LoadingState } from "../components/common/States";
import { useCart } from "../context/CartContext";
import { useSettings } from "../context/SettingsContext";

export function CartPage() {
  const { cart, isLoading, updateQuantity, removeItem } = useCart();
  const { settings } = useSettings();
  const navigate = useNavigate();

  if (isLoading) return <LoadingState message="جاري تحميل سلة التسوق..." />;

  const items = cart?.items || [];

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <EmptyState
          title="سلة التسوق فارغة حالياً"
          description="لم تقم بإضافة أي نباتات أو منتجات إلى سلتك بعد. استكشف متجرنا واختر ما يناسب مساحتك."
          actionLabel="تصفح المتجر"
          onAction={() => navigate("/shop")}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-center gap-3">
        <ShoppingBag className="h-7 w-7 text-forest" />
        <h1 className="text-3xl font-extrabold text-forest">
          سلة التسوق ({cart?.total_items || 0} منتج)
        </h1>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {items.map((item) => (
            <div
              key={item.id}
              className="card-surface flex flex-col gap-4 p-4 sm:flex-row sm:items-center"
            >
              <img
                src={
                  item.product_detail.primary_image ||
                  "https://images.unsplash.com/photo-1545241047-6083a3684587?auto=format&fit=crop&w=400&q=80"
                }
                alt={item.product_detail.name}
                className="h-24 w-24 rounded-2xl object-cover"
              />
              <div className="flex-1">
                <Link
                  to={`/products/${item.product_detail.slug}`}
                  className="text-base font-extrabold text-forest hover:underline"
                >
                  {item.product_detail.name}
                </Link>
                <p className="mt-1 text-xs text-dark-text/60">
                  {item.product_detail.category_name}
                </p>
                <p className="mt-2 text-sm font-bold text-dark-text">
                  سعر الوحدة: {Number(item.unit_price).toLocaleString("ar-EG")}{" "}
                  {settings.currency_symbol}
                </p>
              </div>

              <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                <div className="flex items-center gap-2 rounded-xl border border-forest/15 bg-cream/60 px-2 py-1">
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    className="rounded p-1 text-forest hover:bg-white"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="min-w-[28px] text-center text-sm font-bold">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    className="rounded p-1 text-forest hover:bg-white"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-base font-extrabold text-forest">
                    {Number(item.line_total).toLocaleString("ar-EG")}{" "}
                    {settings.currency_symbol}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    className="rounded-lg p-1.5 text-red-500 hover:bg-red-50"
                    aria-label="حذف المنتج"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="card-surface h-fit p-6">
          <h2 className="text-xl font-extrabold text-forest">ملخص الطلب</h2>
          <div className="mt-5 space-y-3 border-b border-forest/10 pb-4 text-sm">
            <div className="flex justify-between">
              <span className="text-dark-text/75">المجموع الفرعي</span>
              <span className="font-bold">
                {Number(cart?.subtotal || 0).toLocaleString("ar-EG")}{" "}
                {settings.currency_symbol}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-dark-text/75">رسوم التوصيل</span>
              <span className="font-bold">
                {Number(cart?.shipping_fee || 0) === 0
                  ? "مجاني"
                  : `${Number(cart?.shipping_fee).toLocaleString("ar-EG")} ${settings.currency_symbol}`}
              </span>
            </div>
            <p className="rounded-xl bg-sage-light/35 px-3 py-2 text-xs font-medium text-forest">
              التوصيل مجاني للطلبات فوق{" "}
              {Number(settings.free_delivery_threshold).toLocaleString("ar-EG")}{" "}
              {settings.currency_symbol}.
            </p>
          </div>

          <div className="mt-4 flex justify-between text-lg font-extrabold text-forest">
            <span>الإجمالي النهائي</span>
            <span>
              {Number(cart?.total_amount || 0).toLocaleString("ar-EG")}{" "}
              {settings.currency_symbol}
            </span>
          </div>

          <Link to="/checkout" className="btn-primary mt-6 w-full py-3.5 text-base">
            متابعة إتمام الطلب
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
