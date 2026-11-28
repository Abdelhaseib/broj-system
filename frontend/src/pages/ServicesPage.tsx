import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { CheckCircle2, ImagePlus, Send } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { api } from "../api/endpoints";
import { extractErrorMessage } from "../api/client";
import { ErrorState, LoadingState } from "../components/common/States";

export function ServicesPage() {
  const [searchParams] = useSearchParams();
  const formRef = useRef<HTMLDivElement | null>(null);

  const { data: services = [], isLoading, isError, refetch } = useQuery({
    queryKey: ["services"],
    queryFn: () => api.getServices(false),
  });

  const [form, setForm] = useState({
    service: "",
    service_type: searchParams.get("service") || "",
    customer_name: "",
    phone: "",
    email: "",
    location: "",
    project_description: "",
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [submitMessage, setSubmitMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    const srvParam = searchParams.get("service");
    if (srvParam) {
      setForm((prev) => ({ ...prev, service_type: srvParam }));
    } else if (services.length > 0 && !form.service_type) {
      setForm((prev) => ({
        ...prev,
        service: String(services[0].id),
        service_type: services[0].name,
      }));
    }
  }, [searchParams, services]);

  const mutation = useMutation({
    mutationFn: api.submitServiceInquiry,
    onSuccess: (res) => {
      setSubmitMessage({ type: "success", text: res.message });
      setForm((prev) => ({
        ...prev,
        customer_name: "",
        phone: "",
        email: "",
        location: "",
        project_description: "",
      }));
      setImageFile(null);
    },
    onError: (err) => {
      setSubmitMessage({
        type: "error",
        text: extractErrorMessage(err, "حدث خطأ أثناء إرسال الطلب."),
      });
    },
  });

  const handleRequestService = (serviceId: number, serviceName: string) => {
    setForm((prev) => ({
      ...prev,
      service: String(serviceId),
      service_type: serviceName,
    }));
    formRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitMessage(null);
    const fd = new FormData();
    if (form.service) fd.append("service", form.service);
    fd.append("service_type", form.service_type);
    fd.append("customer_name", form.customer_name);
    fd.append("phone", form.phone);
    fd.append("email", form.email);
    fd.append("location", form.location);
    fd.append("project_description", form.project_description);
    if (imageFile) fd.append("image", imageFile);
    mutation.mutate(fd);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="rounded-3xl bg-forest px-6 py-12 text-center text-white sm:px-12">
        <span className="inline-block rounded-full bg-white/15 px-4 py-1 text-xs font-bold text-sage">
          خدمات اللاندسكيب والري
        </span>
        <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">
          خدماتنا في تصميم وتنسيق الحدائق
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-white/85">
          من التصميم الهندسي ثلاثي الأبعاد إلى تركيب شبكات الري وزراعة الأشجار والصيانة الدورية، نرافقك خطوة بخطوة لتحويل مساحتك إلى واحة طبيعية متكاملة.
        </p>
      </div>

      {/* Services List */}
      <div className="mt-12">
        {isLoading ? (
          <LoadingState message="جاري تحميل الخدمات..." />
        ) : isError ? (
          <ErrorState onRetry={() => refetch()} />
        ) : (
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {services.map((srv) => (
              <div
                key={srv.id}
                className="card-surface flex flex-col overflow-hidden transition hover:-translate-y-1 hover:shadow-soft"
              >
                <div className="aspect-[16/10] overflow-hidden bg-cream-dark">
                  <img
                    src={
                      srv.display_image ||
                      "https://images.unsplash.com/photo-1558904541-efa843a96f01?auto=format&fit=crop&w=900&q=80"
                    }
                    alt={srv.name}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h2 className="text-xl font-extrabold text-forest">{srv.name}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-dark-text/75">
                    {srv.description}
                  </p>

                  {srv.features && srv.features.length > 0 && (
                    <ul className="mt-4 space-y-2 border-t border-forest/10 pt-4 text-xs font-medium text-dark-text/85">
                      {srv.features.map((feat, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sage-dark" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  <button
                    type="button"
                    onClick={() => handleRequestService(srv.id, srv.name)}
                    className="btn-primary mt-6 w-full py-2.5 text-sm"
                  >
                    اطلب الخدمة
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Service Inquiry Form */}
      <section ref={formRef} className="mt-16">
        <div className="card-surface mx-auto max-w-3xl p-6 sm:p-10">
          <h2 className="text-2xl font-extrabold text-forest">نموذج طلب خدمة تنسيق حدائق</h2>
          <p className="mt-1 text-sm text-dark-text/70">
            أرسل لنا تفاصيل مساحتك وسيتواصل معك مهندسنا المختص لتحديد موعد المعاينة وعرض السعر.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-bold">اسم العميل *</label>
              <input
                type="text"
                required
                value={form.customer_name}
                onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                className="input-field"
                placeholder="الاسم الكامل"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-bold">رقم الهاتف *</label>
              <input
                type="tel"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="input-field"
                placeholder="01xxxxxxxxx"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-bold">البريد الإلكتروني *</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="input-field"
                placeholder="example@email.com"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-bold">نوع الخدمة *</label>
              <select
                required
                value={form.service_type}
                onChange={(e) => {
                  const selected = services.find((s) => s.name === e.target.value);
                  setForm({
                    ...form,
                    service_type: e.target.value,
                    service: selected ? String(selected.id) : "",
                  });
                }}
                className="input-field"
              >
                <option value="">اختر نوع الخدمة</option>
                {services.map((srv) => (
                  <option key={srv.id} value={srv.name}>
                    {srv.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-bold">الموقع / المدينة *</label>
              <input
                type="text"
                required
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="input-field"
                placeholder="مثال: التجمع الخامس - القاهرة الجديدة"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-bold">وصف المشروع والمساحة *</label>
              <textarea
                required
                rows={4}
                value={form.project_description}
                onChange={(e) =>
                  setForm({ ...form, project_description: e.target.value })
                }
                className="input-field"
                placeholder="اذكر المساحة التقريبية، نوع المكان (فيلا، شقة، روف، شركة)، وما ترغب في تنفيذه..."
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-bold">
                رفع صورة للموقع (اختياري)
              </label>
              <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-forest/30 bg-cream/50 px-4 py-3 text-sm text-forest hover:bg-sage-light/25">
                <ImagePlus className="h-5 w-5" />
                <span>{imageFile ? imageFile.name : "اختر صورة من جهازك (PNG, JPG)"}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                />
              </label>
            </div>

            <div className="sm:col-span-2 pt-2">
              <button
                type="submit"
                disabled={mutation.isPending}
                className="btn-primary w-full py-3.5 text-base"
              >
                <Send className="h-4 w-4" />
                {mutation.isPending ? "جاري إرسال الطلب..." : "إرسال طلب الخدمة"}
              </button>
            </div>

            {submitMessage && (
              <div
                className={`sm:col-span-2 rounded-xl p-4 text-sm font-semibold ${
                  submitMessage.type === "success"
                    ? "bg-emerald-50 text-emerald-800"
                    : "bg-red-50 text-red-800"
                }`}
              >
                {submitMessage.text}
              </div>
            )}
          </form>
        </div>
      </section>
    </div>
  );
}
