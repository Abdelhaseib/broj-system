import { useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  BadgeDollarSign,
  Clock,
  Package,
  ShoppingCart,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";
import { api } from "../../api/endpoints";
import { ErrorState, LoadingState } from "../../components/common/States";
import { useSettings } from "../../context/SettingsContext";

export function AdminOverviewPage() {
  const { settings } = useSettings();
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["admin-dashboard"],
    queryFn: api.getAdminDashboard,
  });

  if (isLoading) return <LoadingState message="جاري تحميل إحصائيات لوحة الإدارة..." />;
  if (isError || !data) return <ErrorState onRetry={() => refetch()} />;

  const { kpis, low_stock_products, recent_orders, sales_chart, status_breakdown } = data;
  const maxSales = Math.max(...sales_chart.map((d) => d.sales), 1);

  const kpiCards = [
    {
      label: "إجمالي المبيعات",
      value: `${kpis.total_sales.toLocaleString("ar-EG")} ${settings.currency_symbol}`,
      icon: BadgeDollarSign,
      color: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "إجمالي الطلبات",
      value: kpis.total_orders,
      icon: ShoppingCart,
      color: "bg-forest/10 text-forest",
    },
    {
      label: "المنتجات",
      value: kpis.total_products,
      icon: Package,
      color: "bg-sage-light/45 text-forest-dark",
    },
    {
      label: "العملاء",
      value: kpis.total_customers,
      icon: Users,
      color: "bg-sky-50 text-sky-700",
    },
    {
      label: "طلبات قيد الانتظار",
      value: kpis.pending_orders,
      icon: Clock,
      color: "bg-amber-50 text-amber-700",
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-forest">نظرة عامة على المتجر</h1>
        <p className="text-sm text-dark-text/70">
          ملخص مباشر للمبيعات، الطلبات، حالة المخزون، وأحدث الأنشطة.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="card-surface p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-dark-text/65">{card.label}</span>
                <div className={`rounded-xl p-2 ${card.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-3 text-2xl font-extrabold text-forest">{card.value}</p>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card-surface p-6 lg:col-span-2">
          <h2 className="text-lg font-extrabold text-forest">
            تحليلات المبيعات (آخر 14 يوماً)
          </h2>
          <div className="mt-6 flex h-56 items-end gap-2">
            {sales_chart.map((point) => {
              const heightPct = Math.max(6, Math.round((point.sales / maxSales) * 100));
              return (
                <div
                  key={point.date}
                  className="group flex flex-1 flex-col items-center gap-2"
                >
                  <div className="relative flex w-full flex-1 items-end">
                    <div
                      style={{ height: `${heightPct}%` }}
                      className="w-full rounded-t-lg bg-forest/80 transition-all group-hover:bg-sage"
                      title={`${point.date}: ${point.sales} ${settings.currency_symbol} (${point.orders} طلب)`}
                    />
                  </div>
                  <span className="text-[10px] font-semibold text-dark-text/60">
                    {point.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card-surface p-6">
          <h2 className="text-lg font-extrabold text-forest">توزيع حالات الطلبات</h2>
          <div className="mt-5 space-y-3">
            {status_breakdown.map((st) => (
              <div key={st.status} className="flex items-center justify-between text-sm">
                <span className="font-semibold text-dark-text/80">{st.label}</span>
                <span className="rounded-lg bg-cream px-3 py-1 font-extrabold text-forest">
                  {st.count}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Low Stock & Recent Orders */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card-surface p-6">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-forest">
              <AlertTriangle className="h-5 w-5 text-amber-600" />
              منتجات منخفضة المخزون
            </h2>
            <Link to="/admin/products" className="text-xs font-bold text-forest hover:underline">
              إدارة المنتجات
            </Link>
          </div>
          <div className="mt-4 divide-y divide-forest/10">
            {low_stock_products.length === 0 ? (
              <p className="py-6 text-center text-sm text-dark-text/60">
                جميع المنتجات متوفرة بكميات جيدة.
              </p>
            ) : (
              low_stock_products.map((p) => (
                <div key={p.id} className="flex items-center justify-between py-3 text-sm">
                  <div>
                    <p className="font-bold text-dark-text">{p.name}</p>
                    <p className="text-xs text-dark-text/60">{p.category_name}</p>
                  </div>
                  <span className="rounded-lg bg-red-100 px-3 py-1 text-xs font-extrabold text-red-700">
                    متبقي {p.stock_quantity}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="card-surface p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-forest">أحدث الطلبات</h2>
            <Link to="/admin/orders" className="text-xs font-bold text-forest hover:underline">
              كل الطلبات
            </Link>
          </div>
          <div className="mt-4 divide-y divide-forest/10">
            {recent_orders.length === 0 ? (
              <p className="py-6 text-center text-sm text-dark-text/60">
                لا توجد طلبات حتى الآن.
              </p>
            ) : (
              recent_orders.map((ord) => (
                <div key={ord.id} className="flex items-center justify-between py-3 text-sm">
                  <div>
                    <p className="font-mono font-bold text-forest">{ord.order_number}</p>
                    <p className="text-xs text-dark-text/65">{ord.full_name}</p>
                  </div>
                  <div className="text-left">
                    <p className="font-bold text-forest">
                      {Number(ord.total_amount).toLocaleString("ar-EG")} {settings.currency_symbol}
                    </p>
                    <span className="text-xs text-dark-text/70">{ord.status_display}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
