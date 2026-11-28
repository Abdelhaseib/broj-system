import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Edit3, ImagePlus, Plus, Star, Trash2, X } from "lucide-react";
import { api } from "../../api/endpoints";
import { extractErrorMessage } from "../../api/client";
import { LoadingState } from "../../components/common/States";
import { useSettings } from "../../context/SettingsContext";
import type { Product } from "../../types";

const EMPTY_FORM = {
  name: "",
  category: "",
  description: "",
  regular_price: "",
  discount_price: "",
  stock_quantity: "10",
  product_type: "indoor",
  is_indoor: true,
  is_outdoor: false,
  is_featured: false,
  is_active: true,
  image_urls_text: "",
  care_info: {
    plant_type: "",
    plant_size: "",
    sunlight_requirements: "",
    watering_requirements: "",
    soil_type: "",
    humidity_level: "",
    care_instructions: "",
  },
};

export function AdminProductsPage() {
  const { settings } = useSettings();
  const queryClient = useQueryClient();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [files, setFiles] = useState<File[]>([]);
  const [formError, setFormError] = useState<string | null>(null);

  const { data: productsRes, isLoading } = useQuery({
    queryKey: ["admin-products"],
    queryFn: () => api.getProducts({ include_inactive: "true", page_size: 100 }),
  });

  const { data: categories = [] } = useQuery({
    queryKey: ["admin-categories"],
    queryFn: () => api.getCategories(true),
  });

  const invalidateCatalog = () => {
    queryClient.invalidateQueries({ queryKey: ["admin-products"] });
    queryClient.invalidateQueries({ queryKey: ["shop-products"] });
    queryClient.invalidateQueries({ queryKey: ["featured-products"] });
    queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
  };

  const saveMutation = useMutation({
    mutationFn: ({ id, fd }: { id?: number; fd: FormData }) =>
      id ? api.updateProduct(id, fd) : api.createProduct(fd),
    onSuccess: () => {
      invalidateCatalog();
      setModalOpen(false);
      setEditingProduct(null);
      setFiles([]);
    },
    onError: (err) => {
      setFormError(extractErrorMessage(err, "تعذر حفظ المنتج."));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: api.deleteProduct,
    onSuccess: invalidateCatalog,
  });

  const toggleActiveMutation = useMutation({
    mutationFn: ({ id, is_active }: { id: number; is_active: boolean }) => {
      const fd = new FormData();
      fd.append("is_active", String(is_active));
      return api.updateProduct(id, fd);
    },
    onSuccess: invalidateCatalog,
  });

  const openCreateModal = () => {
    setEditingProduct(null);
    setForm({
      ...EMPTY_FORM,
      category: categories[0] ? String(categories[0].id) : "",
    });
    setFiles([]);
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setForm({
      name: product.name,
      category: String(product.category),
      description: product.description,
      regular_price: product.regular_price,
      discount_price: product.discount_price || "",
      stock_quantity: String(product.stock_quantity),
      product_type: product.product_type,
      is_indoor: product.is_indoor,
      is_outdoor: product.is_outdoor,
      is_featured: product.is_featured,
      is_active: product.is_active,
      image_urls_text: "",
      care_info: {
        plant_type: product.care_info?.plant_type || "",
        plant_size: product.care_info?.plant_size || "",
        sunlight_requirements: product.care_info?.sunlight_requirements || "",
        watering_requirements: product.care_info?.watering_requirements || "",
        soil_type: product.care_info?.soil_type || "",
        humidity_level: product.care_info?.humidity_level || "",
        care_instructions: product.care_info?.care_instructions || "",
      },
    });
    setFiles([]);
    setFormError(null);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const fd = new FormData();
    fd.append("name", form.name);
    fd.append("category", form.category);
    fd.append("description", form.description);
    fd.append("regular_price", form.regular_price);
    if (form.discount_price) {
      fd.append("discount_price", form.discount_price);
    }
    fd.append("stock_quantity", form.stock_quantity);
    fd.append("product_type", form.product_type);
    fd.append("is_indoor", String(form.is_indoor));
    fd.append("is_outdoor", String(form.is_outdoor));
    fd.append("is_featured", String(form.is_featured));
    fd.append("is_active", String(form.is_active));
    fd.append("care_info", JSON.stringify(form.care_info));

    files.forEach((f) => fd.append("uploaded_images", f));
    const urls = form.image_urls_text
      .split("\n")
      .map((u) => u.trim())
      .filter(Boolean);
    urls.forEach((u) => fd.append("image_urls", u));

    saveMutation.mutate({ id: editingProduct?.id, fd });
  };

  const products = productsRes?.results || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-forest">إدارة المنتجات والنباتات</h1>
          <p className="text-sm text-dark-text/70">
            إضافة وتعديل وحذف المنتجات وتحديث المخزون والصور ومعلومات العناية.
          </p>
        </div>
        <button type="button" onClick={openCreateModal} className="btn-primary py-2.5 text-sm">
          <Plus className="h-4 w-4" />
          إضافة منتج جديد
        </button>
      </div>

      {isLoading ? (
        <LoadingState message="جاري تحميل المنتجات..." />
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="w-full text-right text-sm">
            <thead className="border-b border-forest/10 bg-cream/70 text-xs font-extrabold text-forest">
              <tr>
                <th className="px-4 py-3">المنتج</th>
                <th className="px-4 py-3">التصنيف</th>
                <th className="px-4 py-3">السعر</th>
                <th className="px-4 py-3">المخزون</th>
                <th className="px-4 py-3">مميز</th>
                <th className="px-4 py-3">الحالة</th>
                <th className="px-4 py-3">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-forest/10">
              {products.map((product) => (
                <tr key={product.id} className="hover:bg-cream/40">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={
                          product.primary_image ||
                          "https://images.unsplash.com/photo-1545241047-6083a3684587?auto=format&fit=crop&w=200&q=80"
                        }
                        alt={product.name}
                        className="h-12 w-12 rounded-xl object-cover"
                      />
                      <div>
                        <p className="font-bold text-dark-text">{product.name}</p>
                        <p className="text-xs text-dark-text/55">{product.sku}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-dark-text/80">{product.category_name}</td>
                  <td className="px-4 py-3 font-bold text-forest">
                    {Number(product.effective_price).toLocaleString("ar-EG")}{" "}
                    {settings.currency_symbol}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                        product.stock_quantity <= 5
                          ? "bg-red-100 text-red-700"
                          : "bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      {product.stock_quantity}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {product.is_featured ? (
                      <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() =>
                        toggleActiveMutation.mutate({
                          id: product.id,
                          is_active: !product.is_active,
                        })
                      }
                      className={`rounded-lg px-3 py-1 text-xs font-bold ${
                        product.is_active
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-gray-200 text-gray-700"
                      }`}
                    >
                      {product.is_active ? "نشط" : "معطل"}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(product)}
                        className="rounded-lg bg-cream p-2 text-forest hover:bg-sage-light/50"
                        title="تعديل"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(`هل أنت متأكد من حذف "${product.name}"؟`)) {
                            deleteMutation.mutate(product.id);
                          }
                        }}
                        className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100"
                        title="حذف"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create/Edit Product Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-forest/10 pb-4">
              <h2 className="text-xl font-extrabold text-forest">
                {editingProduct ? "تعديل المنتج" : "إضافة منتج جديد"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 hover:bg-cream"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-bold">اسم المنتج *</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="input-field text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold">التصنيف *</label>
                  <select
                    required
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="input-field text-sm"
                  >
                    <option value="">اختر التصنيف</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold">نوع المنتج *</label>
                  <select
                    value={form.product_type}
                    onChange={(e) => setForm({ ...form, product_type: e.target.value })}
                    className="input-field text-sm"
                  >
                    <option value="indoor">نبات داخلي</option>
                    <option value="outdoor">نبات خارجي</option>
                    <option value="ornamental_tree">شجرة زينة</option>
                    <option value="fruit_tree">شجرة فاكهة</option>
                    <option value="flowering">نبات مزهر</option>
                    <option value="gardening_supply">مستلزمات حدائق</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold">السعر الأساسي *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={form.regular_price}
                    onChange={(e) => setForm({ ...form, regular_price: e.target.value })}
                    className="input-field text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold">سعر الخصم (اختياري)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={form.discount_price}
                    onChange={(e) => setForm({ ...form, discount_price: e.target.value })}
                    className="input-field text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold">الكمية في المخزون *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={form.stock_quantity}
                    onChange={(e) => setForm({ ...form, stock_quantity: e.target.value })}
                    className="input-field text-sm"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-5 text-xs font-bold">
                  <label className="flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={form.is_indoor}
                      onChange={(e) => setForm({ ...form, is_indoor: e.target.checked })}
                      className="accent-forest"
                    />
                    داخلي
                  </label>
                  <label className="flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={form.is_outdoor}
                      onChange={(e) => setForm({ ...form, is_outdoor: e.target.checked })}
                      className="accent-forest"
                    />
                    خارجي
                  </label>
                  <label className="flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={form.is_featured}
                      onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
                      className="accent-forest"
                    />
                    منتج مميز
                  </label>
                  <label className="flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={form.is_active}
                      onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                      className="accent-forest"
                    />
                    نشط بالمتجر
                  </label>
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-bold">وصف المنتج *</label>
                  <textarea
                    required
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    className="input-field text-sm"
                  />
                </div>
              </div>

              {/* Plant Care Info */}
              <div className="rounded-2xl bg-cream/70 p-4">
                <h3 className="mb-3 text-sm font-extrabold text-forest">
                  معلومات العناية بالنبات
                </h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    placeholder="نوع النبات"
                    value={form.care_info.plant_type}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        care_info: { ...form.care_info, plant_type: e.target.value },
                      })
                    }
                    className="input-field text-xs"
                  />
                  <input
                    type="text"
                    placeholder="حجم النبات"
                    value={form.care_info.plant_size}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        care_info: { ...form.care_info, plant_size: e.target.value },
                      })
                    }
                    className="input-field text-xs"
                  />
                  <input
                    type="text"
                    placeholder="متطلبات الإضاءة والشمس"
                    value={form.care_info.sunlight_requirements}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        care_info: {
                          ...form.care_info,
                          sunlight_requirements: e.target.value,
                        },
                      })
                    }
                    className="input-field text-xs"
                  />
                  <input
                    type="text"
                    placeholder="متطلبات الري"
                    value={form.care_info.watering_requirements}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        care_info: {
                          ...form.care_info,
                          watering_requirements: e.target.value,
                        },
                      })
                    }
                    className="input-field text-xs"
                  />
                  <textarea
                    rows={2}
                    placeholder="تعليمات العناية الكاملة"
                    value={form.care_info.care_instructions}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        care_info: {
                          ...form.care_info,
                          care_instructions: e.target.value,
                        },
                      })
                    }
                    className="input-field text-xs sm:col-span-2"
                  />
                </div>
              </div>

              {/* Images */}
              <div className="space-y-2">
                <label className="block text-xs font-bold">
                  رفع صور متعددة للمنتج
                </label>
                <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-forest/30 bg-cream/40 p-3 text-xs font-semibold text-forest">
                  <ImagePlus className="h-4 w-4" />
                  <span>
                    {files.length > 0
                      ? `تم اختيار ${files.length} صورة`
                      : "اختر صور من جهازك (يمكن تحديد أكثر من صورة)"}
                  </span>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => setFiles(Array.from(e.target.files || []))}
                  />
                </label>

                <textarea
                  rows={2}
                  placeholder="أو أضف روابط صور مباشرة (رابط في كل سطر)"
                  value={form.image_urls_text}
                  onChange={(e) => setForm({ ...form, image_urls_text: e.target.value })}
                  className="input-field text-xs"
                />

                {editingProduct && editingProduct.images.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-2">
                    {editingProduct.images.map((img) => (
                      <div key={img.id} className="relative h-16 w-16 overflow-hidden rounded-xl border">
                        <img src={img.url} alt="" className="h-full w-full object-cover" />
                        <button
                          type="button"
                          onClick={async () => {
                            await api.deleteProductImage(editingProduct.id, img.id);
                            invalidateCatalog();
                          }}
                          className="absolute left-0.5 top-0.5 rounded-full bg-red-600 p-0.5 text-white"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {formError && (
                <p className="rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-700">
                  {formError}
                </p>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn-secondary py-2.5 text-sm"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={saveMutation.isPending}
                  className="btn-primary py-2.5 text-sm"
                >
                  {saveMutation.isPending ? "جاري الحفظ..." : "حفظ المنتج"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
