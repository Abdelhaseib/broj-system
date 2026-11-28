import { useState } from "react";
import { Leaf, ShieldCheck } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { extractErrorMessage } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
export function AdminLoginPage() {
  const { adminLogin } = useAuth();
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
      await adminLogin(email, password);
      navigate("/admin");
    } catch (err) {
      setError(extractErrorMessage(err, "فشل تسجيل الدخول إلى لوحة الإدارة."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-forest px-4 py-12">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl">
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-forest text-white">
            <ShieldCheck className="h-8 w-8 text-sage" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold text-forest">
            دخول لوحة تحكم الإدارة
          </h1>
          <p className="mt-1 text-sm text-dark-text/70">
            منطقة محمية لإدارة المنتجات، الخدمات، الطلبات، ومحتوى الموقع.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-bold">البريد الإلكتروني للإدارة</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-field"
              placeholder="admin@murooj.com"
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
            {loading ? "جاري التحقق..." : "تسجيل الدخول"}
          </button>
        </form>

        <div className="mt-6 border-t border-forest/10 pt-4 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-forest hover:underline"
          >
            <Leaf className="h-4 w-4" />
            العودة إلى المتجر العام
          </Link>
        </div>
      </div>
    </div>
  );
}
