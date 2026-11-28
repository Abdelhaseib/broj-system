import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Edit3, Plus, Trash2, X } from "lucide-react";
import { api } from "../../api/endpoints";
import { extractErrorMessage } from "../../api/client";
import { LoadingState } from "../../components/common/States";
import type { ServiceItem } from "../../types";

export function AdminServicesPage() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<"services" | "inquiries">("services");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ServiceItem | null>(null);
  const [form, setForm] = useState({
    name: "",
    short_description: "",
    description: "",
    features_text: "",
    image_url: "",
    display_order: "0",
    is_active: true,
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { data: services = [], isLoading: loadingServices } = useQuery({
    queryKey: ["admin-services"],
    queryFn: () => api.getServices(true),
  });

  const { data: inquiriesRes, isLoading: loadingInquiries } = useQuery({
    queryKey: ["admin-inquiries"],
    queryFn: () => api.getServiceInquiries(),
  });

  const refreshServices = () => {
    queryClient.invalidateQueries({ queryKey: ["admin-services"] });
    queryClient.invalidateQueries({ queryKey: ["services"] });
  };

  const saveMutation = useMutation({
    mutationFn: ({ id, fd }: { id?: number; fd: FormData }) =>
      id ? api.updateService(id, fd) : api.createService(fd),
    onSuccess: () => {
      refreshServices();
      setModalOpen(false);
      setEditing(null);
      setImageFile(null);
    },
    onError: (err) => setError(extractErrorMessage(err, "تعذر حفظ الخدمة.")),
  });

  const deleteMutation = useMutation({
    mutationFn: api.deleteService,
    onSuccess: refreshServices,
  });

  const inquiryStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      api.updateServiceInquiry(id, { status }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-inquiries"] }),
  });

  const openModal = (srv?: ServiceItem) => {
    setError(null);
    setImageFile(null);
    if (srv) {
      setEditing(srv);
      setForm({
        name: srv.name,
        short_description: srv.short_description || "",
        description: srv.description,
        features_text: (srv.features || []).join("\n"),
        image_url: srv.image_url || "",
        display_order: String(srv.display_order),
        is_active: srv.is_active,
      });
    } else {
      setEditing(null);
      setForm({
        name: "",
        short_description: "",
        description: "",
        features_text: "",
        image_url: "",
        display_order: "0",
        is_active: true,
      });
    }
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append("name", form.name);
    fd.append("short_description", form.short_description);
    fd.append("description", form.description);
    const features = form.features_text
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    fd.append("features", JSON.stringify(features));
    fd.append("image_url", form.image_url);
    fd.append("display_order", form.display_order);
    fd.append("is_active", String(form.is_active));
    if (imageFile) fd.append("image", imageFile);
    saveMutation.mutate({ id: editing?.id, fd });
  };

  const inquiries = inquiriesRes?.results || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-forest">
            إدارة خدمات تنسيق الحدائق والاستفسارات
          </h1>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("services")}
            className={`rounded-xl px-4 py-2 text-sm font-bold ${
              activeTab === "services" ? "bg-forest text-white" : "bg-white text-forest"
            }`}
          >
            الخدمات ({services.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("inquiries")}
            className={`rounded-xl px-4 py-2 text-sm font-bold ${
              activeTab === "inquiries" ? "bg-forest text-white" : "bg-white text-forest"
            }`}
          >
            طلبات العملاء ({inquiries.length})
          </button>
          {activeTab === "services" && (
            <button
              type="button"
              onClick={() => openModal()}
              className="btn-primary py-2 text-sm"
            >
              <Plus className="h-4 w-4" />
              إضافة خدمة
            </button>
          )}
        </div>
      </div>

      {activeTab === "services" ? (
        loadingServices ? (
          <LoadingState />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {services.map((srv) => (
              <div key={srv.id} className="card-surface overflow-hidden">
                <div className="aspect-[16/9] bg-cream-dark">
                  <img
                    src={
                      srv.display_image ||
                      "https://images.unsplash.com/photo-1558904541-efa843a96f01?auto=format&fit=crop&w=800&q=80"
                    }
                    alt={srv.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-extrabold text-forest">{srv.name}</h3>
                    <span
                      className={`rounded-lg px-2 py-0.5 text-xs font-bold ${
                        srv.is_active
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-gray-200 text-gray-700"
                      }`}
                    >
                      {srv.is_active ? "نشطة" : "معطلة"}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-dark-text/75">
                    {srv.short_description || srv.description}
                  </p>
                  <div className="mt-4 flex justify-end gap-2 border-t border-forest/10 pt-3">
                    <button
                      type="button"
                      onClick={() => openModal(srv)}
                      className="rounded-lg bg-cream p-2 text-forest"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(`حذف خدمة "${srv.name}"؟`)) {
                          deleteMutation.mutate(srv.id);
                        }
                      }}
                      className="rounded-lg bg-red-50 p-2 text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      ) : loadingInquiries ? (
        <LoadingState />
      ) : (
        <div className="space-y-4">
          {inquiries.map((inq) => (
            <div key={inq.id} className="card-surface p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h3 className="text-base font-extrabold text-forest">
                    {inq.service_type}
                  </h3>
                  <p className="mt-1 text-sm font-semibold">
                    {inq.customer_name} — <span dir="ltr">{inq.phone}</span> — {inq.email}
                  </p>
                  <p className="mt-1 text-xs text-dark-text/65">الموقع: {inq.location}</p>
                </div>
                <select
                  value={inq.status}
                  onChange={(e) =>
                    inquiryStatusMutation.mutate({ id: inq.id, status: e.target.value })
                  }
                  className="input-field w-44 text-xs font-bold"
                >
                  <option value="new">طلب جديد</option>
                  <option value="contacted">تم التواصل</option>
                  <option value="quoted">تم إرسال عرض السعر</option>
                  <option value="in_progress">قيد التنفيذ</option>
                  <option value="completed">مكتمل</option>
                  <option value="cancelled">ملغي</option>
                </select>
              </div>
              <p className="mt-3 rounded-xl bg-cream/60 p-3 text-sm">
                {inq.project_description}
              </p>
              {inq.image_url && (
                <a
                  href={inq.image_url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-block text-xs font-bold text-forest underline"
                >
                  عرض صورة الموقع المرفقة
                </a>
              )}
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-forest/10 pb-3">
              <h2 className="text-lg font-extrabold text-forest">
                {editing ? "تعديل الخدمة" : "إضافة خدمة جديدة"}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-3">
              <input
                type="text"
                required
                placeholder="اسم الخدمة *"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="input-field text-sm"
              />
              <input
                type="text"
                placeholder="وصف مختصر"
                value={form.short_description}
                onChange={(e) =>
                  setForm({ ...form, short_description: e.target.value })
                }
                className="input-field text-sm"
              />
              <textarea
                required
                rows={3}
                placeholder="وصف الخدمة الكامل *"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="input-field text-sm"
              />
              <textarea
                rows={3}
                placeholder="مميزات الخدمة (ميزة في كل سطر)"
                value={form.features_text}
                onChange={(e) => setForm({ ...form, features_text: e.target.value })}
                className="input-field text-sm"
              />
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                className="input-field text-xs"
              />
              <input
                type="url"
                placeholder="أو رابط صورة خارجي"
                value={form.image_url}
                onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                className="input-field text-sm"
              />
              <label className="flex items-center gap-2 text-xs font-bold">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                  className="accent-forest"
                />
                الخدمة نشطة بالموقع
              </label>

              {error && <p className="text-xs font-semibold text-red-600">{error}</p>}

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn-secondary py-2 text-sm"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={saveMutation.isPending}
                  className="btn-primary py-2 text-sm"
                >
                  حفظ
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
