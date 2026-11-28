import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Banknote, CreditCard, Lock, ShieldCheck } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api/endpoints";
import { extractErrorMessage } from "../api/client";
import { EmptyState, LoadingState } from "../components/common/States";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useSettings } from "../context/SettingsContext";

const EGYPT_GOVERNORATES = [
  "القاهرة",
  "الجيزة",
  "الإسكندرية",
  "القليوبية",
  "الشرقية",
  "الدقهلية",
  "الغربية",
  "المنوفية",
  "البحيرة",
  "الفيوم",
  "بني سويف",
  "المنيا",
  "أسيوط",
  "سوهاج",
  "السويس",
  "الإسماعيلية",
  "بورسعيد",
  "دمياط",
  "البحر الأحمر",
  "مطروح",
];

export function CheckoutPage() {
  const { cart, isLoading, refreshCart } = useCart();
  const { settings } = useSettings();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    full_name: user?.full_name || "",
    phone: user?.phone || "",
    email: user?.email || "",
    governorate: user?.profile?.governorate || "القاهرة",
    city: user?.profile?.city || "",
    full_address: "",
    notes: "",
    payment_method: (settings.enable_cod ? "cod" : "fawry") as "cod" | "fawry",
    save_address: true,
  });
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const checkoutMutation = useMutation({
    mutationFn: api.checkout,
    onSuccess: (res) => {
      refreshCart();
      if (res.payment_required && res.payment_url) {
        window.location.href = res.payment_url;
        return;
      }
      navigate(`/order-confirmation/${res.order.order_number}`, {
        state: {
          order: res.order,
          paymentError: res.payment_error || null,
        },
      });
    },
    onError: (err) => {
      setErrorMsg(extractErrorMessage(err, "تعذر إتمام الطلب. يرجى مراجعة البيانات."));
    },
  });

  if (isLoading) return <LoadingState message="جاري تجهيز صفحة الدفع..." />;

  const items = cart?.items || [];
  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <EmptyState
          title="سلة التسوق فارغة"
          description="أضف منتجات إلى سلتك أولاً لتتمكن من إتمام عملية الشراء."
          actionLabel="العودة إلى المتجر"
          onAction={() => navigate("/shop")}
        />
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    checkoutMutation.mutate(form);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold text-forest">إتمام الطلب</h1>
      <p className="mt-1 text-sm text-dark-text/70">
        أدخل بيانات التوصيل واختر وسيلة الدفع المناسبة لك.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 grid gap-8 lg:grid-cols-3">
        {/* Customer & Shipping Form */}
        <div className="space-y-6 lg:col-span-2">
          <div className="card-surface p-6">
            <h2 className="text-lg font-extrabold text-forest">بيانات العميل والتوصيل</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-sm font-bold">الاسم الكامل *</label>
                <input
                  type="text"
                  required
                  value={form.full_name}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                  className="input-field"
                  placeholder="الاسم الثلاثي"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-bold">رقم الهاتف *</label>
                <input
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="input-field"
                  placeholder="01xxxxxxxxx"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-bold">البريد الإلكتروني *</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="input-field"
                  placeholder="example@email.com"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-bold">المحافظة *</label>
                <select
                  required
                  value={form.governorate}
                  onChange={(e) => setForm({ ...form, governorate: e.target.value })}
                  className="input-field"
                >
                  {EGYPT_GOVERNORATES.map((gov) => (
                    <option key={gov} value={gov}>
                      {gov}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-bold">المدينة / المنطقة *</label>
                <input
                  type="text"
                  required
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="input-field"
                  placeholder="مثال: التجمع الخامس / المعادي"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-sm font-bold">العنوان التفصيلي *</label>
                <textarea
                  required
                  rows={2}
                  value={form.full_address}
                  onChange={(e) => setForm({ ...form, full_address: e.target.value })}
                  className="input-field"
                  placeholder="اسم الشارع، رقم العقار، الدور، علامة مميزة..."
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-sm font-bold">ملاحظات إضافية (اختياري)</label>
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="input-field"
                  placeholder="أوقات التوصيل المفضلة أو أي تعليمات خاصة..."
                />
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div className="card-surface p-6">
            <h2 className="text-lg font-extrabold text-forest">طريقة الدفع</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {settings.enable_cod && (
                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-2xl border-2 p-4 transition ${
                    form.payment_method === "cod"
                      ? "border-forest bg-sage-light/25"
                      : "border-forest/15 bg-white hover:border-forest/35"
                  }`}
                >
                  <input
                    type="radio"
                    name="payment_method"
                    value="cod"
                    checked={form.payment_method === "cod"}
                    onChange={() => setForm({ ...form, payment_method: "cod" })}
                    className="mt-1 accent-forest"
                  />
                  <div>
                    <span className="flex items-center gap-2 font-bold text-forest">
                      <Banknote className="h-5 w-5" />
                      الدفع عند الاستلام
                    </span>
                    <span className="mt-1 block text-xs text-dark-text/70">
                      ادفع نقداً عند استلام شحنتك وفحص النباتات.
                    </span>
                  </div>
                </label>
              )}

              {settings.enable_fawry && (
                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-2xl border-2 p-4 transition ${
                    form.payment_method === "fawry"
                      ? "border-forest bg-sage-light/25"
                      : "border-forest/15 bg-white hover:border-forest/35"
                  }`}
                >
                  <input
                    type="radio"
                    name="payment_method"
                    value="fawry"
                    checked={form.payment_method === "fawry"}
                    onChange={() => setForm({ ...form, payment_method: "fawry" })}
                    className="mt-1 accent-forest"
                  />
                  <div>
                    <span className="flex items-center gap-2 font-bold text-forest">
                      <CreditCard className="h-5 w-5" />
                      الدفع الإلكتروني (فوري باي FawryPay)
                    </span>
                    <span className="mt-1 block text-xs text-dark-text/70">
                      الدفع بالبطاقة البنكية أو كود فوري عبر بوابة FawryPay الآمنة.
                    </span>
                  </div>
                </label>
              )}
            </div>
          </div>

          {errorMsg && (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-800">
              {errorMsg}
            </div>
          )}
        </div>

        {/* Order Summary */}
        <div className="card-surface h-fit p-6">
          <h2 className="text-lg font-extrabold text-forest">ملخص الطلب</h2>
          <div className="mt-4 divide-y divide-forest/10">
            {items.map((item) => (
              <div key={item.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                <div>
                  <p className="font-bold text-dark-text">{item.product_detail.name}</p>
                  <p className="text-xs text-dark-text/60">الكمية: {item.quantity}</p>
                </div>
                <span className="font-bold text-forest">
                  {Number(item.line_total).toLocaleString("ar-EG")} {settings.currency_symbol}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-4 space-y-2 border-t border-forest/10 pt-4 text-sm">
            <div className="flex justify-between">
              <span className="text-dark-text/75">المجموع الفرعي</span>
              <span className="font-bold">
                {Number(cart?.subtotal).toLocaleString("ar-EG")} {settings.currency_symbol}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-dark-text/75">رسوم الشحن</span>
              <span className="font-bold">
                {Number(cart?.shipping_fee) === 0
                  ? "مجاني"
                  : `${Number(cart?.shipping_fee).toLocaleString("ar-EG")} ${settings.currency_symbol}`}
              </span>
            </div>
            <div className="flex justify-between border-t border-forest/10 pt-3 text-lg font-extrabold text-forest">
              <span>الإجمالي</span>
              <span>
                {Number(cart?.total_amount).toLocaleString("ar-EG")} {settings.currency_symbol}
              </span>
            </div>
          </div>

          <button
            type="submit"
            disabled={checkoutMutation.isPending}
            className="btn-primary mt-6 w-full py-3.5 text-base"
          >
            <Lock className="h-4 w-4" />
            {checkoutMutation.isPending ? "جاري تأكيد الطلب..." : "تأكيد وإتمام الطلب"}
          </button>

          <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-dark-text/65">
            <ShieldCheck className="h-4 w-4 text-sage-dark" />
            معاملة آمنة ومحمية بالكامل
          </p>

          <Link
            to="/cart"
            className="mt-3 block text-center text-xs font-semibold text-forest hover:underline"
          >
            العودة لتعديل السلة
          </Link>
        </div>
      </form>
    </div>
  );
}
