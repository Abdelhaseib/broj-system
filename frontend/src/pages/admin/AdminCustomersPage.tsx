import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Eye, Search, X } from "lucide-react";
import { api } from "../../api/endpoints";
import { LoadingState } from "../../components/common/States";
import { useSettings } from "../../context/SettingsContext";
import type { AdminCustomer } from "../../types";

export function AdminCustomersPage() {
  const { settings } = useSettings();
  const [search, setSearch] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState<AdminCustomer | null>(null);

  const { data: customersRes, isLoading } = useQuery({
    queryKey: ["admin-customers", search],
    queryFn: () => api.getAdminCustomers(search || undefined),
  });

  const { data: customerOrders = [], isLoading: loadingOrders } = useQuery({
    queryKey: ["admin-customer-orders", selectedCustomer?.id],
    queryFn: () => api.getCustomerOrders(selectedCustomer!.id),
    enabled: Boolean(selectedCustomer),
  });

  const customers = customersRes?.results || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-forest">إدارة العملاء</h1>
          <p className="text-sm text-dark-text/70">
            عرض بيانات العملاء المسجلين وسجل طلباتهم وإجمالي مشترياتهم.
          </p>
        </div>

        <div className="relative w-full max-w-xs">
          <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-dark-text/50" />
          <input
            type="text"
            placeholder="بحث بالاسم أو البريد أو الهاتف..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pr-9 text-sm"
          />
        </div>
      </div>

      {isLoading ? (
        <LoadingState message="جاري تحميل قائمة العملاء..." />
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="w-full text-right text-sm">
            <thead className="border-b border-forest/10 bg-cream/70 text-xs font-extrabold text-forest">
              <tr>
                <th className="px-4 py-3">العميل</th>
                <th className="px-4 py-3">البريد الإلكتروني</th>
                <th className="px-4 py-3">الهاتف</th>
                <th className="px-4 py-3">عدد الطلبات</th>
                <th className="px-4 py-3">إجمالي المشتريات</th>
                <th className="px-4 py-3">سجل الطلبات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-forest/10">
              {customers.map((cust) => (
                <tr key={cust.id} className="hover:bg-cream/40">
                  <td className="px-4 py-3 font-bold text-forest">
                    {cust.full_name || "عميل"}
                  </td>
                  <td className="px-4 py-3">{cust.email}</td>
                  <td className="px-4 py-3" dir="ltr">
                    {cust.phone || "—"}
                  </td>
                  <td className="px-4 py-3 font-bold">{cust.orders_count}</td>
                  <td className="px-4 py-3 font-extrabold text-forest">
                    {Number(cust.total_spent).toLocaleString("ar-EG")}{" "}
                    {settings.currency_symbol}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => setSelectedCustomer(cust)}
                      className="inline-flex items-center gap-1 rounded-lg bg-cream px-3 py-1.5 text-xs font-bold text-forest hover:bg-sage-light/40"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      عرض السجل
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selectedCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-forest/10 pb-3">
              <h2 className="text-lg font-extrabold text-forest">
                سجل طلبات: {selectedCustomer.full_name || selectedCustomer.email}
              </h2>
              <button type="button" onClick={() => setSelectedCustomer(null)}>
                <X className="h-5 w-5" />
              </button>
            </div>

            {loadingOrders ? (
              <LoadingState />
            ) : customerOrders.length === 0 ? (
              <p className="py-8 text-center text-sm text-dark-text/65">
                لا توجد طلبات مسجلة لهذا العميل.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {customerOrders.map((ord) => (
                  <div
                    key={ord.id}
                    className="flex items-center justify-between rounded-2xl border border-forest/10 p-4 text-sm"
                  >
                    <div>
                      <p className="font-mono font-bold text-forest">{ord.order_number}</p>
                      <p className="text-xs text-dark-text/60">
                        {new Date(ord.created_at).toLocaleDateString("ar-EG")} —{" "}
                        {ord.status_display}
                      </p>
                    </div>
                    <span className="font-extrabold text-forest">
                      {Number(ord.total_amount).toLocaleString("ar-EG")}{" "}
                      {settings.currency_symbol}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
