import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Eye, X } from "lucide-react";
import { api } from "../../api/endpoints";
import { LoadingState } from "../../components/common/States";
import { useSettings } from "../../context/SettingsContext";
import type { Order } from "../../types";

const ORDER_STATUS_OPTIONS = [
  { value: "new", label: "طلب جديد" },
  { value: "under_review", label: "قيد المراجعة" },
  { value: "confirmed", label: "تم التأكيد" },
  { value: "preparing", label: "قيد التجهيز" },
  { value: "shipped", label: "تم الشحن" },
  { value: "delivered", label: "تم التسليم" },
  { value: "cancelled", label: "ملغي" },
];

const PAYMENT_STATUS_OPTIONS = [
  { value: "pending", label: "في انتظار الدفع" },
  { value: "paid", label: "تم الدفع" },
  { value: "failed", label: "فشل الدفع" },
  { value: "refunded", label: "مسترد" },
];

export function AdminOrdersPage() {
  const { settings } = useSettings();
  const queryClient = useQueryClient();

  const [statusFilter, setStatusFilter] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [search, setSearch] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const { data: ordersRes, isLoading } = useQuery({
    queryKey: ["admin-orders", { statusFilter, dateFrom, dateTo, search }],
    queryFn: () =>
      api.getAdminOrders({
        status: statusFilter || undefined,
        date_from: dateFrom || undefined,
        date_to: dateTo || undefined,
        search: search || undefined,
      }),
  });

  const updateMutation = useMutation({
    mutationFn: ({
      orderId,
      payload,
    }: {
      orderId: number;
      payload: { status?: string; payment_status?: string };
    }) => api.updateAdminOrderStatus(orderId, payload),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ["admin-orders"] });
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
      if (selectedOrder?.id === updated.id) {
        setSelectedOrder(updated);
      }
    },
  });

  const orders = ordersRes?.results || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-forest">إدارة الطلبات</h1>
        <p className="text-sm text-dark-text/70">
          تتبع طلبات العملاء، تحديث حالات التجهيز والشحن، ومراجعة المدفوعات.
        </p>
      </div>

      {/* Filters */}
      <div className="card-surface grid gap-3 p-4 sm:grid-cols-4">
        <input
          type="text"
          placeholder="بحث برقم الطلب أو اسم العميل..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input-field text-sm"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-field text-sm"
        >
          <option value="">كل حالات الطلب</option>
          {ORDER_STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <input
          type="date"
          value={dateFrom}
          onChange={(e) => setDateFrom(e.target.value)}
          className="input-field text-sm"
          title="من تاريخ"
        />
        <input
          type="date"
          value={dateTo}
          onChange={(e) => setDateTo(e.target.value)}
          className="input-field text-sm"
          title="إلى تاريخ"
        />
      </div>

      {isLoading ? (
        <LoadingState message="جاري تحميل الطلبات..." />
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="w-full text-right text-sm">
            <thead className="border-b border-forest/10 bg-cream/70 text-xs font-extrabold text-forest">
              <tr>
                <th className="px-4 py-3">رقم الطلب</th>
                <th className="px-4 py-3">العميل</th>
                <th className="px-4 py-3">الإجمالي</th>
                <th className="px-4 py-3">حالة الطلب</th>
                <th className="px-4 py-3">حالة الدفع</th>
                <th className="px-4 py-3">التاريخ</th>
                <th className="px-4 py-3">التفاصيل</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-forest/10">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-cream/40">
                  <td className="px-4 py-3 font-mono font-bold text-forest">
                    {order.order_number}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-bold">{order.full_name}</p>
                    <p className="text-xs text-dark-text/60" dir="ltr">
                      {order.phone}
                    </p>
                  </td>
                  <td className="px-4 py-3 font-extrabold text-forest">
                    {Number(order.total_amount).toLocaleString("ar-EG")}{" "}
                    {settings.currency_symbol}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={order.status}
                      onChange={(e) =>
                        updateMutation.mutate({
                          orderId: order.id,
                          payload: { status: e.target.value },
                        })
                      }
                      className="input-field py-1.5 text-xs font-bold"
                    >
                      {ORDER_STATUS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={order.payment_status}
                      onChange={(e) =>
                        updateMutation.mutate({
                          orderId: order.id,
                          payload: { payment_status: e.target.value },
                        })
                      }
                      className="input-field py-1.5 text-xs font-bold"
                    >
                      {PAYMENT_STATUS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3 text-xs text-dark-text/65">
                    {new Date(order.created_at).toLocaleDateString("ar-EG")}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => setSelectedOrder(order)}
                      className="rounded-lg bg-cream p-2 text-forest hover:bg-sage-light/40"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-forest/10 pb-3">
              <h2 className="text-lg font-extrabold text-forest">
                تفاصيل الطلب {selectedOrder.order_number}
              </h2>
              <button type="button" onClick={() => setSelectedOrder(null)}>
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 grid gap-3 rounded-2xl bg-cream/60 p-4 text-sm sm:grid-cols-2">
              <div>
                <span className="text-xs text-dark-text/60">العميل:</span>
                <p className="font-bold">{selectedOrder.full_name}</p>
              </div>
              <div>
                <span className="text-xs text-dark-text/60">الهاتف والبريد:</span>
                <p className="font-bold">
                  {selectedOrder.phone} — {selectedOrder.email}
                </p>
              </div>
              <div className="sm:col-span-2">
                <span className="text-xs text-dark-text/60">عنوان التوصيل:</span>
                <p className="font-bold">
                  {selectedOrder.governorate} / {selectedOrder.city} —{" "}
                  {selectedOrder.full_address}
                </p>
              </div>
              {selectedOrder.notes && (
                <div className="sm:col-span-2">
                  <span className="text-xs text-dark-text/60">ملاحظات العميل:</span>
                  <p className="font-semibold">{selectedOrder.notes}</p>
                </div>
              )}
              <div>
                <span className="text-xs text-dark-text/60">وسيلة الدفع:</span>
                <p className="font-bold">{selectedOrder.payment_method_display}</p>
              </div>
              <div>
                <span className="text-xs text-dark-text/60">حالة الدفع:</span>
                <p className="font-bold">{selectedOrder.payment_status_display}</p>
              </div>
            </div>

            <div className="mt-4 space-y-2 text-sm">
              <h3 className="font-extrabold text-forest">المنتجات</h3>
              {selectedOrder.items.map((item) => (
                <div
                  key={item.id}
                  className="flex justify-between rounded-xl border border-forest/10 p-3"
                >
                  <span>
                    {item.product_name} × {item.quantity}
                  </span>
                  <span className="font-bold text-forest">
                    {Number(item.line_total).toLocaleString("ar-EG")}{" "}
                    {settings.currency_symbol}
                  </span>
                </div>
              ))}
              <div className="flex justify-between border-t border-forest/10 pt-3 font-extrabold text-forest">
                <span>الإجمالي النهائي (شامل الشحن)</span>
                <span>
                  {Number(selectedOrder.total_amount).toLocaleString("ar-EG")}{" "}
                  {settings.currency_symbol}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
