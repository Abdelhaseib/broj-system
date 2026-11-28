import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Plus, Save, Trash2 } from "lucide-react";
import { api } from "../../api/endpoints";
import { extractErrorMessage } from "../../api/client";
import { LoadingState } from "../../components/common/States";

export function AdminContentSettingsPage() {
  const queryClient = useQueryClient();

  const { data: settings, isLoading } = useQuery({
    queryKey: ["website-settings"],
    queryFn: api.getSettings,
  });

  const { data: banners = [] } = useQuery({
    queryKey: ["admin-banners"],
    queryFn: () => api.getBanners(true),
  });

  const [form, setForm] = useState<Record<string, string | boolean>>({});
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [heroFile, setHeroFile] = useState<File | null>(null);
  const [saveMsg, setSaveMsg] = useState<string | null>(null);

  const [newBanner, setNewBanner] = useState({
    title: "",
    subtitle: "",
    badge_text: "",
    cta_text: "تسوق الآن",
    cta_link: "/shop?on_sale=true",
    image_url: "",
  });

  useEffect(() => {
    if (settings) {
      setForm({
        company_name: settings.company_name,
        tagline: settings.tagline,
        hero_headline: settings.hero_headline,
        hero_description: settings.hero_description,
        hero_image_url: settings.hero_image_url || "",
        about_intro: settings.about_intro,
        about_vision: settings.about_vision,
        about_mission: settings.about_mission,
        about_values: settings.about_values,
        about_experience_years: String(settings.about_experience_years),
        phone: settings.phone,
        whatsapp_number: settings.whatsapp_number,
        email: settings.email,
        address: settings.address,
        working_hours: settings.working_hours,
        google_maps_embed_url: settings.google_maps_embed_url,
        facebook_url: settings.facebook_url,
        instagram_url: settings.instagram_url,
        twitter_url: settings.twitter_url,
        youtube_url: settings.youtube_url,
        currency_code: settings.currency_code,
        currency_symbol: settings.currency_symbol,
        delivery_fee: settings.delivery_fee,
        free_delivery_threshold: settings.free_delivery_threshold,
        enable_cod: settings.enable_cod,
        enable_fawry: settings.enable_fawry,
      });
    }
  }, [settings]);

  const updateSettingsMutation = useMutation({
    mutationFn: api.updateSettings,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["website-settings"] });
      setSaveMsg("تم حفظ التعديلات وتحديث الموقع بنجاح!");
      setLogoFile(null);
      setHeroFile(null);
    },
    onError: (err) => setSaveMsg(extractErrorMessage(err, "فشل حفظ الإعدادات.")),
  });

  const createBannerMutation = useMutation({
    mutationFn: api.createBanner,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-banners"] });
      queryClient.invalidateQueries({ queryKey: ["banners"] });
      setNewBanner({
        title: "",
        subtitle: "",
        badge_text: "",
        cta_text: "تسوق الآن",
        cta_link: "/shop?on_sale=true",
        image_url: "",
      });
    },
  });

  const deleteBannerMutation = useMutation({
    mutationFn: api.deleteBanner,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-banners"] });
      queryClient.invalidateQueries({ queryKey: ["banners"] });
    },
  });

  if (isLoading) return <LoadingState message="جاري تحميل إعدادات الموقع..." />;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaveMsg(null);
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => {
      fd.append(k, String(v));
    });
    if (logoFile) fd.append("logo", logoFile);
    if (heroFile) fd.append("hero_image", heroFile);
    updateSettingsMutation.mutate(fd);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-forest">
          إدارة المحتوى وإعدادات المتجر
        </h1>
        <p className="text-sm text-dark-text/70">
          تحديث الهوية البصرية، محتوى الصفحة الرئيسية، بيانات التواصل، رسوم التوصيل، ووسائل الدفع.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Branding & Hero */}
        <div className="card-surface p-6">
          <h2 className="text-lg font-extrabold text-forest">
            الهوية البصرية والصفحة الرئيسية (الهيرو)
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold">اسم الشركة / المتجر</label>
              <input
                type="text"
                value={String(form.company_name || "")}
                onChange={(e) => setForm({ ...form, company_name: e.target.value })}
                className="input-field text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">الشعار اللفظي</label>
              <input
                type="text"
                value={String(form.tagline || "")}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                className="input-field text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">رفع شعار الموقع (Logo)</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setLogoFile(e.target.files?.[0] || null)}
                className="input-field text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">رفع صورة الهيرو</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setHeroFile(e.target.files?.[0] || null)}
                className="input-field text-xs"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold">عنوان الهيرو الرئيسي</label>
              <input
                type="text"
                value={String(form.hero_headline || "")}
                onChange={(e) => setForm({ ...form, hero_headline: e.target.value })}
                className="input-field text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold">وصف الهيرو</label>
              <textarea
                rows={2}
                value={String(form.hero_description || "")}
                onChange={(e) => setForm({ ...form, hero_description: e.target.value })}
                className="input-field text-sm"
              />
            </div>
          </div>
        </div>

        {/* Store, Delivery & Payments */}
        <div className="card-surface p-6">
          <h2 className="text-lg font-extrabold text-forest">
            إعدادات التوصيل والعملة والدفع
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-bold">رمز العملة</label>
              <input
                type="text"
                value={String(form.currency_code || "EGP")}
                onChange={(e) => setForm({ ...form, currency_code: e.target.value })}
                className="input-field text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">اسم العملة بالعربية</label>
              <input
                type="text"
                value={String(form.currency_symbol || "ج.م")}
                onChange={(e) => setForm({ ...form, currency_symbol: e.target.value })}
                className="input-field text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">رسوم التوصيل</label>
              <input
                type="number"
                step="0.01"
                value={String(form.delivery_fee || "0")}
                onChange={(e) => setForm({ ...form, delivery_fee: e.target.value })}
                className="input-field text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">حد التوصيل المجاني</label>
              <input
                type="number"
                step="0.01"
                value={String(form.free_delivery_threshold || "0")}
                onChange={(e) =>
                  setForm({ ...form, free_delivery_threshold: e.target.value })
                }
                className="input-field text-sm"
              />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-6 text-sm font-bold">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={Boolean(form.enable_cod)}
                onChange={(e) => setForm({ ...form, enable_cod: e.target.checked })}
                className="accent-forest"
              />
              تفعيل الدفع عند الاستلام
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={Boolean(form.enable_fawry)}
                onChange={(e) => setForm({ ...form, enable_fawry: e.target.checked })}
                className="accent-forest"
              />
              تفعيل الدفع الإلكتروني (فوري باي)
            </label>
          </div>
        </div>

        {/* Contact & Social */}
        <div className="card-surface p-6">
          <h2 className="text-lg font-extrabold text-forest">
            بيانات التواصل ووسائل التواصل الاجتماعي
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <input
              type="text"
              placeholder="رقم الهاتف"
              value={String(form.phone || "")}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="input-field text-sm"
            />
            <input
              type="text"
              placeholder="رقم الواتساب (دولي بدون +)"
              value={String(form.whatsapp_number || "")}
              onChange={(e) => setForm({ ...form, whatsapp_number: e.target.value })}
              className="input-field text-sm"
            />
            <input
              type="email"
              placeholder="البريد الإلكتروني"
              value={String(form.email || "")}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="input-field text-sm"
            />
            <input
              type="text"
              placeholder="العنوان"
              value={String(form.address || "")}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="input-field text-sm"
            />
            <input
              type="url"
              placeholder="رابط فيسبوك"
              value={String(form.facebook_url || "")}
              onChange={(e) => setForm({ ...form, facebook_url: e.target.value })}
              className="input-field text-sm"
            />
            <input
              type="url"
              placeholder="رابط إنستغرام"
              value={String(form.instagram_url || "")}
              onChange={(e) => setForm({ ...form, instagram_url: e.target.value })}
              className="input-field text-sm"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <button
            type="submit"
            disabled={updateSettingsMutation.isPending}
            className="btn-primary py-3"
          >
            <Save className="h-4 w-4" />
            {updateSettingsMutation.isPending ? "جاري الحفظ..." : "حفظ جميع الإعدادات"}
          </button>
          {saveMsg && (
            <span className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700">
              <CheckCircle2 className="h-4 w-4" />
              {saveMsg}
            </span>
          )}
        </div>
      </form>

      {/* Homepage Banners Manager */}
      <div className="card-surface p-6">
        <h2 className="text-lg font-extrabold text-forest">
          إدارة بانرات العروض بالصفحة الرئيسية
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {banners.map((b) => (
            <div
              key={b.id}
              className="flex items-center justify-between gap-4 rounded-2xl border border-forest/10 p-4"
            >
              <div>
                <p className="font-bold text-forest">{b.title}</p>
                <p className="text-xs text-dark-text/65">{b.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => deleteBannerMutation.mutate(b.id)}
                className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData();
            Object.entries(newBanner).forEach(([k, v]) => fd.append(k, v));
            createBannerMutation.mutate(fd);
          }}
          className="mt-6 grid gap-3 border-t border-forest/10 pt-5 sm:grid-cols-3"
        >
          <input
            type="text"
            required
            placeholder="عنوان البانر"
            value={newBanner.title}
            onChange={(e) => setNewBanner({ ...newBanner, title: e.target.value })}
            className="input-field text-sm"
          />
          <input
            type="text"
            placeholder="وصف مختصر"
            value={newBanner.subtitle}
            onChange={(e) => setNewBanner({ ...newBanner, subtitle: e.target.value })}
            className="input-field text-sm"
          />
          <input
            type="url"
            placeholder="رابط صورة البانر"
            value={newBanner.image_url}
            onChange={(e) => setNewBanner({ ...newBanner, image_url: e.target.value })}
            className="input-field text-sm"
          />
          <button type="submit" className="btn-secondary py-2 text-sm sm:w-fit">
            <Plus className="h-4 w-4" />
            إضافة بانر
          </button>
        </form>
      </div>
    </div>
  );
}
