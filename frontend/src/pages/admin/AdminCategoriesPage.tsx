import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Edit3, Plus, Trash2, X } from "lucide-react";
import { api } from "../../api/endpoints";
import { extractErrorMessage } from "../../api/client";
import { LoadingState } from "../../components/common/States";
import type { Category } from "../../types";

export function AdminCategoriesPage() {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState({
    name: "",
    description: "",
    image_url: "",
    display_order: "0",
    is_active: true,
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { data: categories = [], isLoading } = useQuery({
    queryKey: ["admin-categories"],
    queryFn: () => api.getCategories(true),
  });

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["admin-categories"] });
    queryClient.invalidateQueries({ queryKey: ["categories"] });
  };

  const saveMutation = useMutation({
    mutationFn: ({ id, fd }: { id?: number; fd: FormData }) =>
      id ? api.updateCategory(id, fd) : api.createCategory(fd),
    onSuccess: () => {
      refresh();
      setModalOpen(false);
      setEditing(null);
      setImageFile(null);
    },
    onError: (err) => setError(extractErrorMessage(err, "تعذر حفظ التصنيف.")),
  });

  const deleteMutation = useMutation({
    mutationFn: api.deleteCategory,
    onSuccess: refresh,
    onError: (err) => alert(extractErrorMessage(err, "لا يمكن حذف تصنيف يحتوي على منتجات.")),
  });

  const openModal = (cat?: Category) => {
    setError(null);
    setImageFile(null);
    if (cat) {
      setEditing(cat);
      setForm({
        name: cat.name,
        description: cat.description || "",
        image_url: cat.image_url || "",
        display_order: String(cat.display_order),
        is_active: cat.is_active,
      });
    } else {
      setEditing(null);
      setForm({
        name: "",
        description: "",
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
    fd.append("description", form.description);
    fd.append("image_url", form.image_url);
    fd.append("display_order", form.display_order);
    fd.append("is_active", String(form.is_active));
    if (imageFile) fd.append("image", imageFile);
    saveMutation.mutate({ id: editing?.id, fd });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-forest">إدارة التصنيفات</h1>
          <p className="text-sm text-dark-text/70">
            إضافة وتعديل وحذف أقسام المتجر وصورها.
          </p>
        </div>
        <button type="button" onClick={() => openModal()} className="btn-primary py-2.5 text-sm">
          <Plus className="h-4 w-4" />
          إضافة تصنيف
        </button>
      </div>

      {isLoading ? (
        <LoadingState />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <div key={cat.id} className="card-surface overflow-hidden">
              <div className="aspect-[16/9] bg-cream-dark">
                <img
                  src={
                    cat.display_image ||
                    "https://images.unsplash.com/photo-1545241047-6083a3684587?auto=format&fit=crop&w=600&q=80"
                  }
                  alt={cat.name}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-extrabold text-forest">{cat.name}</h3>
                  <span
                    className={`rounded-lg px-2 py-0.5 text-xs font-bold ${
                      cat.is_active
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-gray-200 text-gray-700"
                    }`}
                  >
                    {cat.is_active ? "نشط" : "معطل"}
                  </span>
                </div>
                <p className="mt-1 line-clamp-2 text-xs text-dark-text/70">
                  {cat.description}
                </p>
                <div className="mt-4 flex items-center justify-between border-t border-forest/10 pt-3">
                  <span className="text-xs font-semibold text-dark-text/60">
                    {cat.products_count} منتج
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => openModal(cat)}
                      className="rounded-lg bg-cream p-2 text-forest hover:bg-sage-light/40"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(`حذف تصنيف "${cat.name}"؟`)) {
                          deleteMutation.mutate(cat.id);
                        }
                      }}
                      className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-forest/10 pb-3">
              <h2 className="text-lg font-extrabold text-forest">
                {editing ? "تعديل التصنيف" : "إضافة تصنيف جديد"}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-bold">اسم التصنيف *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="input-field text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold">الوصف</label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="input-field text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold">رفع صورة التصنيف</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                  className="input-field text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold">أو رابط صورة خارجي</label>
                <input
                  type="url"
                  value={form.image_url}
                  onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                  className="input-field text-sm"
                />
              </div>
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-xs font-bold">
                  <input
                    type="checkbox"
                    checked={form.is_active}
                    onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                    className="accent-forest"
                  />
                  نشط بالمتجر
                </label>
                <input
                  type="number"
                  value={form.display_order}
                  onChange={(e) => setForm({ ...form, display_order: e.target.value })}
                  className="input-field w-24 text-xs"
                  placeholder="الترتيب"
                />
              </div>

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
