import { useState } from "react";
import {
  FolderTree,
  LayoutDashboard,
  Leaf,
  LogOut,
  Menu,
  Package,
  Settings,
  ShoppingCart,
  Sprout,
  Store,
  Users,
  X,
} from "lucide-react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useSettings } from "../../context/SettingsContext";

const ADMIN_NAV = [
  { to: "/admin", label: "نظرة عامة", icon: LayoutDashboard, end: true },
  { to: "/admin/products", label: "المنتجات والنباتات", icon: Sprout },
  { to: "/admin/categories", label: "التصنيفات", icon: FolderTree },
  { to: "/admin/services", label: "الخدمات والطلبات", icon: Leaf },
  { to: "/admin/orders", label: "إدارة الطلبات", icon: ShoppingCart },
  { to: "/admin/customers", label: "العملاء", icon: Users },
  { to: "/admin/settings", label: "المحتوى والإعدادات", icon: Settings },
];

export function AdminLayout() {
  const { user, logout } = useAuth();
  const { settings } = useSettings();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const SidebarContent = (
    <div className="flex h-full flex-col bg-forest text-white">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10">
            <Package className="h-5 w-5 text-sage" />
          </div>
          <div>
            <p className="text-sm font-extrabold">لوحة تحكم الإدارة</p>
            <p className="text-xs text-white/65">{settings.company_name}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1 text-white/75 lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 p-4">
        {ADMIN_NAV.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                  isActive
                    ? "bg-sage text-forest-dark shadow"
                    : "text-white/85 hover:bg-white/10"
                }`
              }
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4 space-y-2">
        <Link
          to="/"
          className="flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-white/20"
        >
          <Store className="h-4 w-4 text-sage" />
          معاينة المتجر العام
        </Link>
        <button
          type="button"
          onClick={async () => {
            await logout();
            navigate("/admin/login");
          }}
          className="flex w-full items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold text-red-200 transition hover:bg-red-500/20"
        >
          <LogOut className="h-4 w-4" />
          تسجيل الخروج ({user?.full_name || user?.email})
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-cream text-dark-text">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">{SidebarContent}</aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <div className="w-72" onClick={(e) => e.stopPropagation()}>
            {SidebarContent}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex flex-1 flex-col overflow-x-hidden">
        <header className="flex items-center justify-between border-b border-forest/10 bg-white px-4 py-3.5 sm:px-6">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="rounded-xl border border-forest/15 p-2 text-forest lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="text-sm font-bold text-forest">
            مرحباً، {user?.full_name || "مدير النظام"}
          </div>
          <Link to="/" className="text-xs font-bold text-forest hover:underline">
            العودة للموقع ←
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
