import { useState } from "react";
import {
  Leaf,
  Menu,
  Search,
  ShoppingBag,
  User as UserIcon,
  X,
} from "lucide-react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import { useSettings } from "../../context/SettingsContext";

const NAV_LINKS = [
  { to: "/", label: "الرئيسية", end: true },
  { to: "/shop", label: "المتجر" },
  { to: "/shop?product_type=indoor", label: "النباتات" },
  { to: "/services", label: "خدماتنا" },
  { to: "/about", label: "من نحن" },
  { to: "/contact", label: "تواصل معنا" },
];

export function Navbar() {
  const { settings } = useSettings();
  const { cart, openDrawer } = useCart();
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setMobileOpen(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-forest/10 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3">
          {settings.display_logo ? (
            <img
              src={settings.display_logo}
              alt={settings.company_name}
              className="h-11 w-11 rounded-xl object-cover"
            />
          ) : (
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-forest text-white shadow-sm">
              <Leaf className="h-6 w-6 text-sage" />
            </div>
          )}
          <div>
            <span className="block text-lg font-extrabold leading-tight text-forest">
              {settings.company_name}
            </span>
            <span className="hidden text-xs text-dark-text/60 sm:block">
              {settings.tagline}
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-6 lg:flex">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `text-sm font-semibold transition-colors ${
                  isActive
                    ? "text-forest underline decoration-sage decoration-2 underline-offset-8"
                    : "text-dark-text/80 hover:text-forest"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Search toggle */}
          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-forest/10 bg-cream/60 text-forest transition hover:bg-sage-light/40"
            aria-label="بحث"
          >
            <Search className="h-5 w-5" />
          </button>

          {/* Cart icon */}
          <button
            type="button"
            onClick={openDrawer}
            className="relative flex h-10 items-center gap-2 rounded-xl border border-forest/10 bg-cream/60 px-3 text-forest transition hover:bg-sage-light/40"
            aria-label="سلة التسوق"
          >
            <ShoppingBag className="h-5 w-5" />
            <span className="hidden text-sm font-semibold sm:inline">السلة</span>
            <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-forest px-1.5 text-xs font-bold text-white">
              {cart?.total_items ?? 0}
            </span>
          </button>

          {/* User / Admin link */}
          {user ? (
            <Link
              to={isAdmin ? "/admin" : "/profile"}
              className="hidden items-center gap-2 rounded-xl bg-forest px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-forest-dark sm:inline-flex"
            >
              <UserIcon className="h-4 w-4" />
              <span>{isAdmin ? "لوحة الإدارة" : "حسابي"}</span>
            </Link>
          ) : (
            <Link
              to="/login"
              className="hidden items-center gap-2 rounded-xl border border-forest/20 px-3.5 py-2 text-sm font-semibold text-forest transition hover:bg-sage-light/30 sm:inline-flex"
            >
              <UserIcon className="h-4 w-4" />
              <span>دخول</span>
            </Link>
          )}

          {/* Mobile Menu button */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-forest/10 text-forest lg:hidden"
            aria-label="القائمة"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-forest/10 bg-cream/70 px-4 py-3">
          <form
            onSubmit={handleSearch}
            className="mx-auto flex max-w-2xl items-center gap-2"
          >
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث عن نبات، شجرة، أو مستلزمات حدائق..."
              className="input-field flex-1"
              autoFocus
            />
            <button type="submit" className="btn-primary py-2.5">
              بحث
            </button>
          </form>
        </div>
      )}

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="border-t border-forest/10 bg-white px-4 py-4 lg:hidden">
          <nav className="flex flex-col gap-2">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-semibold text-dark-text hover:bg-cream"
              >
                {item.label}
              </NavLink>
            ))}
            <div className="mt-2 flex gap-2 border-t border-forest/10 pt-3">
              <Link
                to="/track-order"
                onClick={() => setMobileOpen(false)}
                className="btn-secondary flex-1 py-2 text-sm"
              >
                تتبع الطلب
              </Link>
              <Link
                to={user ? (isAdmin ? "/admin" : "/profile") : "/login"}
                onClick={() => setMobileOpen(false)}
                className="btn-primary flex-1 py-2 text-sm"
              >
                {user ? (isAdmin ? "لوحة الإدارة" : "حسابي") : "تسجيل الدخول"}
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
