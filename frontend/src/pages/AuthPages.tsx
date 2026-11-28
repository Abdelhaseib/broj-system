import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { LogOut, Package, User as UserIcon } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api/endpoints";
import { extractErrorMessage } from "../api/client";
import { LoadingState } from "../components/common/States";
import { useAuth } from "../context/AuthContext";
import { useSettings } from "../context/SettingsContext";

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const user = await login(email, password);
      if (user.is_staff || user.role === "admin" || user.role === "staff") {
        navigate("/admin");
      } else {
        navigate("/profile");
      }
    } catch (err) {
      setError(extractErrorMessage(err, "فشل تسجيل الدخول."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="card-surface p-8">
        <h1 className="text-2xl font-extrabold text-forest">تسجيل الدخول</h1>
        <p className="mt-1 text-sm text-dark-text/70">
          أهلاً بعودتك! سجل دخولك لمتابعة طلباتك وإدارة حسابك.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-bold">البريد الإلكتروني</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-field"
              placeholder="name@example.com"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-bold">كلمة المرور</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input-field"
            />
          </div>
          {error && (
            <p className="rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-700">
              {error}
            </p>
          )}
          <button type="submit" disabled={loading} className="btn-primary w-full py-3">
            {loading ? "جاري الدخول..." : "دخول"}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-dark-text/75">
          ليس لديك حساب؟{" "}
          <Link to="/register" className="font-bold text-forest hover:underline">
            إنشاء حساب جديد
          </Link>
        </p>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    password: "",
    password_confirm: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await register(form);
      navigate("/profile");
    } catch (err) {
      setError(extractErrorMessage(err, "تعذر إنشاء الحساب."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="card-surface p-8">
        <h1 className="text-2xl font-extrabold text-forest">إنشاء حساب جديد</h1>
        <p className="mt-1 text-sm text-dark-text/70">
          أنشئ حسابك لمتابعة طلباتك بسهولة والحصول على تجربة تسوق أسرع.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-bold">الاسم الكامل</label>
            <input
              type="text"
              required
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-bold">البريد الإلكتروني</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-bold">رقم الهاتف</label>
            <input
              type="tel"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-bold">كلمة المرور</label>
            <input
              type="password"
              required
              minLength={8}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-bold">تأكيد كلمة المرور</label>
            <input
              type="password"
              required
              minLength={8}
              value={form.password_confirm}
              onChange={(e) => setForm({ ...form, password_confirm: e.target.value })}
              className="input-field"
            />
          </div>
          {error && (
            <p className="rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-700">
              {error}
            </p>
          )}
          <button type="submit" disabled={loading} className="btn-primary w-full py-3">
            {loading ? "جاري التسجيل..." : "إنشاء الحساب"}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-dark-text/75">
          لديك حساب بالفعل؟{" "}
          <Link to="/login" className="font-bold text-forest hover:underline">
            تسجيل الدخول
          </Link>
        </p>
      </div>
    </div>
  );
}

export function ProfilePage() {
  const { user, logout } = useAuth();
  const { settings } = useSettings();
  const navigate = useNavigate();

  const { data: ordersRes, isLoading } = useQuery({
    queryKey: ["my-orders"],
    queryFn: api.getMyOrders,
    enabled: Boolean(user),
  });

  if (!user) return null;

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="card-surface flex flex-wrap items-center justify-between gap-4 p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-forest text-white">
            <UserIcon className="h-7 w-7" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-forest">
              {user.full_name || user.email}
            </h1>
            <p className="text-sm text-dark-text/65">{user.email}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={async () => {
            await logout();
            navigate("/");
          }}
          className="btn-secondary py-2 text-sm text-red-700 hover:border-red-300 hover:bg-red-50"
        >
          <LogOut className="h-4 w-4" />
          تسجيل الخروج
        </button>
      </div>

      <div className="mt-8">
        <h2 className="flex items-center gap-2 text-xl font-extrabold text-forest">
          <Package className="h-5 w-5" />
          سجل طلباتي
        </h2>

        {isLoading ? (
          <LoadingState message="جاري تحميل طلباتك..." />
        ) : !ordersRes?.results.length ? (
          <div className="card-surface mt-4 p-8 text-center text-sm text-dark-text/70">
            لا توجد طلبات مسجلة حتى الآن.
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            {ordersRes.results.map((order) => (
              <div key={order.id} className="card-surface p-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-forest/10 pb-3">
                  <div>
                    <span className="font-mono text-base font-extrabold text-forest">
                      {order.order_number}
                    </span>
                    <span className="mr-3 text-xs text-dark-text/60">
                      {new Date(order.created_at).toLocaleDateString("ar-EG")}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-lg bg-sage-light/45 px-3 py-1 text-xs font-bold text-forest">
                      {order.status_display}
                    </span>
                    <span className="rounded-lg bg-cream px-3 py-1 text-xs font-semibold">
                      {order.payment_status_display}
                    </span>
                  </div>
                </div>
                <div className="mt-3 space-y-1 text-sm">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex justify-between">
                      <span>
                        {item.product_name} × {item.quantity}
                      </span>
                      <span className="font-bold">
                        {Number(item.line_total).toLocaleString("ar-EG")}{" "}
                        {settings.currency_symbol}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="mt-3 flex justify-between border-t border-forest/10 pt-3 font-extrabold text-forest">
                  <span>الإجمالي</span>
                  <span>
                    {Number(order.total_amount).toLocaleString("ar-EG")}{" "}
                    {settings.currency_symbol}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
