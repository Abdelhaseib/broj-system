import { useState } from "react";
import { CheckCircle2, Clock, Package, Search, Truck, XCircle } from "lucide-react";
import { api } from "../api/endpoints";
import { extractErrorMessage } from "../api/client";
import { useSettings } from "../context/SettingsContext";
import type { Order, OrderStatusCode } from "../types";

const ORDER_STEPS: { code: OrderStatusCode; label: string }[] = [
  { code: "new", label: "طلب جديد" },
  { code: "under_review", label: "قيد المراجعة" },
  { code: "confirmed", label: "تم التأكيد" },
  { code: "preparing", label: "قيد التجهيز" },
  { code: "shipped", label: "تم الشحن" },
  { code: "delivered", label: "تم التسليم" },
];

export function OrderTrackingPage() {
  const { settings } = useSettings();
  const [orderNumber, setOrderNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setOrder(null);
    try {
      const res = await api.trackOrder(orderNumber.trim(), phone.trim());
      setOrder(res);
    } catch (err) {
      setError(extractErrorMessage(err, "لم يتم العثور على الطلب."));
    } finally {
      setLoading(false);
    }
  };

  const activeStepIdx = order
    ? ORDER_STEPS.findIndex((s) => s.code === order.status)
    : -1;

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="card-surface p-6 sm:p-10">
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-sage-light/45 text-forest">
            <Truck className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold text-forest sm:text-3xl">
            تتبع حالة طلبك
          </h1>
          <p className="mt-2 text-sm text-dark-text/70">
            أدخل رقم الطلب ورقم الهاتف المستخدم أثناء الشراء لمعرفة حالة الشحنة الحالية.
          </p>
        </div>

        <form onSubmit={handleTrack} className="mt-8 grid gap-4 sm:grid-cols-3">
          <input
            type="text"
            required
            placeholder="رقم الطلب (مثال: MRJ-A1B2C3D4)"
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            className="input-field"
          />
          <input
            type="tel"
            required
            placeholder="رقم الهاتف"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="input-field"
          />
          <button type="submit" disabled={loading} className="btn-primary">
            <Search className="h-4 w-4" />
            {loading ? "جاري البحث..." : "تتبع الطلب"}
          </button>
        </form>

        {error && (
          <div className="mt-6 rounded-xl bg-red-50 p-4 text-center text-sm font-semibold text-red-700">
            {error}
          </div>
        )}

        {order && (
          <div className="mt-8 space-y-6 border-t border-forest/10 pt-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs text-dark-text/60">رقم الطلب</p>
                <p className="text-lg font-extrabold text-forest">{order.order_number}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded-xl bg-sage-light/45 px-4 py-1.5 text-sm font-bold text-forest">
                  {order.status_display}
                </span>
                <span className="rounded-xl bg-cream px-4 py-1.5 text-sm font-semibold text-dark-text">
                  {order.payment_status_display}
                </span>
              </div>
            </div>

            {order.status === "cancelled" ? (
              <div className="flex items-center gap-3 rounded-2xl bg-red-50 p-4 text-red-800">
                <XCircle className="h-6 w-6 shrink-0" />
                <span className="font-semibold">تم إلغاء هذا الطلب.</span>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-6">
                {ORDER_STEPS.map((step, idx) => {
                  const completed = idx <= activeStepIdx;
                  return (
                    <div
                      key={step.code}
                      className={`flex flex-col items-center rounded-2xl border p-3 text-center transition ${
                        completed
                          ? "border-forest bg-forest text-white"
                          : "border-forest/15 bg-cream/60 text-dark-text/60"
                      }`}
                    >
                      {completed ? (
                        <CheckCircle2 className="h-5 w-5 text-sage" />
                      ) : (
                        <Clock className="h-5 w-5" />
                      )}
                      <span className="mt-2 text-xs font-bold">{step.label}</span>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="rounded-2xl bg-cream/60 p-5 text-sm">
              <h3 className="mb-3 flex items-center gap-2 font-extrabold text-forest">
                <Package className="h-4 w-4" />
                تفاصيل المنتجات
              </h3>
              <div className="space-y-2">
                {order.items.map((item) => (
                  <div key={item.id} className="flex justify-between">
                    <span>
                      {item.product_name} × {item.quantity}
                    </span>
                    <span className="font-bold">
                      {Number(item.line_total).toLocaleString("ar-EG")} {settings.currency_symbol}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex justify-between border-t border-forest/10 pt-3 font-extrabold text-forest">
                <span>الإجمالي</span>
                <span>
                  {Number(order.total_amount).toLocaleString("ar-EG")} {settings.currency_symbol}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
