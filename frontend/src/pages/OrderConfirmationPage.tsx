import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, PackageCheck, Search } from "lucide-react";
import { Link, useLocation, useParams, useSearchParams } from "react-router-dom";
import { api } from "../api/endpoints";
import { extractErrorMessage } from "../api/client";
import { LoadingState } from "../components/common/States";
import { useSettings } from "../context/SettingsContext";
import type { Order } from "../types";

export function OrderConfirmationPage() {
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const { settings } = useSettings();

  const state = (location.state || {}) as {
    order?: Order;
    paymentError?: string | null;
  };

  const queryOrderNumber = orderNumber || searchParams.get("order_number") || "";
  const [order, setOrder] = useState<Order | null>(state.order || null);
  const [paymentError, setPaymentError] = useState<string | null>(
    state.paymentError || null
  );
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    // If returning from FawryPay checkout URL, verify transaction status server-side
    if (!state.order && queryOrderNumber) {
      setVerifying(true);
      api
        .verifyFawryReturn(queryOrderNumber)
        .then((verifiedOrder) => {
          setOrder(verifiedOrder);
          if (verifiedOrder.payment_status !== "paid") {
            setPaymentError(
              `حالة الدفع الحالية: ${verifiedOrder.payment_status_display}. لم يتم تأكيد السداد بعد.`
            );
          }
        })
        .catch((err) => {
          setPaymentError(extractErrorMessage(err, "تعذر التحقق من حالة الدفع."));
        })
        .finally(() => setVerifying(false));
    }
  }, [queryOrderNumber, state.order]);

  if (verifying) {
    return <LoadingState message="جاري التحقق من حالة الدفع مع بوابة فوري..." />;
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="card-surface p-8 text-center">
        {paymentError ? (
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 text-amber-700">
            <AlertTriangle className="h-9 w-9" />
          </div>
        ) : (
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="h-9 w-9" />
          </div>
        )}

        <h1 className="mt-5 text-2xl font-extrabold text-forest sm:text-3xl">
          {paymentError
            ? "تم تسجيل طلبك — الدفع الإلكتروني غير مكتمل"
            : "تم استلام طلبك بنجاح!"}
        </h1>

        <p className="mt-2 text-sm text-dark-text/75">
          رقم الطلب المرجعي:{" "}
          <span className="rounded-lg bg-cream px-3 py-1 font-mono font-extrabold text-forest">
            {order?.order_number || queryOrderNumber}
          </span>
        </p>

        {paymentError && (
          <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm font-medium text-amber-900">
            {paymentError}
          </div>
        )}

        {order && (
          <div className="mt-8 space-y-4 rounded-2xl border border-forest/10 bg-cream/50 p-5 text-right text-sm">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <span className="text-xs text-dark-text/60">العميل:</span>
                <p className="font-bold">{order.full_name}</p>
              </div>
              <div>
                <span className="text-xs text-dark-text/60">رقم الهاتف:</span>
                <p className="font-bold" dir="ltr">
                  {order.phone}
                </p>
              </div>
              <div>
                <span className="text-xs text-dark-text/60">العنوان:</span>
                <p className="font-bold">
                  {order.governorate} - {order.city}، {order.full_address}
                </p>
              </div>
              <div>
                <span className="text-xs text-dark-text/60">طريقة وحالة الدفع:</span>
                <p className="font-bold">
                  {order.payment_method_display} ({order.payment_status_display})
                </p>
              </div>
            </div>

            <div className="border-t border-forest/10 pt-3">
              <p className="mb-2 font-bold text-forest">المنتجات المطلوبة:</p>
              {order.items.map((item) => (
                <div key={item.id} className="flex justify-between py-1">
                  <span>
                    {item.product_name} × {item.quantity}
                  </span>
                  <span className="font-bold">
                    {Number(item.line_total).toLocaleString("ar-EG")} {settings.currency_symbol}
                  </span>
                </div>
              ))}
              <div className="mt-3 flex justify-between border-t border-forest/10 pt-2 text-base font-extrabold text-forest">
                <span>الإجمالي النهائي</span>
                <span>
                  {Number(order.total_amount).toLocaleString("ar-EG")} {settings.currency_symbol}
                </span>
              </div>
            </div>
          </div>
        )}

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/track-order" className="btn-primary">
            <Search className="h-4 w-4" />
            تتبع حالة الطلب
          </Link>
          <Link to="/shop" className="btn-secondary">
            <PackageCheck className="h-4 w-4" />
            متابعة التسوق
          </Link>
        </div>
      </div>
    </div>
  );
}
