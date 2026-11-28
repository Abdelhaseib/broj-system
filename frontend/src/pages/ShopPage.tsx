import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Filter, Search, SlidersHorizontal, X } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { api } from "../api/endpoints";
import { ProductCard } from "../components/common/ProductCard";
import { QuickViewModal } from "../components/common/QuickViewModal";
import { EmptyState, ErrorState, LoadingState } from "../components/common/States";
import type { Product } from "../types";

export function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const search = searchParams.get("search") || "";
  const category = searchParams.get("category") || "";
  const placement = searchParams.get("placement") || "";
  const productType = searchParams.get("product_type") || "";
  const minPrice = searchParams.get("min_price") || "";
  const maxPrice = searchParams.get("max_price") || "";
  const ordering = searchParams.get("ordering") || "-created_at";
  const onSale = searchParams.get("on_sale") === "true";
  const page = Number(searchParams.get("page") || "1");

  const [searchInput, setSearchInput] = useState(search);

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  const updateFilter = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    if (key !== "page") {
      next.set("page", "1");
    }
    setSearchParams(next);
  };

  const resetFilters = () => {
    setSearchInput("");
    setSearchParams({});
  };

  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: () => api.getCategories(false),
  });

  const {
    data: productsData,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: [
      "shop-products",
      { search, category, placement, productType, minPrice, maxPrice, ordering, onSale, page },
    ],
    queryFn: () =>
      api.getProducts({
        search: search || undefined,
        category: category || undefined,
        placement: placement || undefined,
        product_type: productType || undefined,
        min_price: minPrice || undefined,
        max_price: maxPrice || undefined,
        ordering: ordering || undefined,
        on_sale: onSale ? "true" : undefined,
        page,
      }),
  });

  const products = productsData?.results || [];
  const totalCount = productsData?.count || 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / 12));

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateFilter("search", searchInput.trim());
  };

  const FilterPanel = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-base font-extrabold text-forest">
          <Filter className="h-4 w-4" /> تصفية المنتجات
        </h3>
        <button
          type="button"
          onClick={resetFilters}
          className="text-xs font-semibold text-red-600 hover:underline"
        >
          إعادة تعيين
        </button>
      </div>

      {/* Category */}
      <div>
        <label className="mb-2 block text-sm font-bold text-dark-text">التصنيف</label>
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() => updateFilter("category", "")}
            className={`w-full rounded-xl px-3 py-2 text-right text-sm transition ${
              !category
                ? "bg-forest font-bold text-white"
                : "bg-cream/70 text-dark-text hover:bg-sage-light/35"
            }`}
          >
            جميع التصنيفات
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => updateFilter("category", cat.slug)}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-right text-sm transition ${
                category === cat.slug
                  ? "bg-forest font-bold text-white"
                  : "bg-cream/70 text-dark-text hover:bg-sage-light/35"
              }`}
            >
              <span>{cat.name}</span>
              <span className="text-xs opacity-75">{cat.products_count}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Indoor / Outdoor */}
      <div>
        <label className="mb-2 block text-sm font-bold text-dark-text">مكان الزراعة</label>
        <select
          value={placement}
          onChange={(e) => updateFilter("placement", e.target.value)}
          className="input-field text-sm"
        >
          <option value="">الكل (داخلي وخارجي)</option>
          <option value="indoor">نباتات داخلية</option>
          <option value="outdoor">نباتات خارجية</option>
        </select>
      </div>

      {/* Product Type */}
      <div>
        <label className="mb-2 block text-sm font-bold text-dark-text">النوع</label>
        <select
          value={productType}
          onChange={(e) => updateFilter("product_type", e.target.value)}
          className="input-field text-sm"
        >
          <option value="">جميع الأنواع</option>
          <option value="indoor">نبات داخلي</option>
          <option value="outdoor">نبات خارجي</option>
          <option value="ornamental_tree">شجرة زينة</option>
          <option value="fruit_tree">شجرة فاكهة</option>
          <option value="flowering">نبات مزهر</option>
          <option value="gardening_supply">مستلزمات حدائق</option>
        </select>
      </div>

      {/* Price Range */}
      <div>
        <label className="mb-2 block text-sm font-bold text-dark-text">نطاق السعر (ج.م)</label>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min="0"
            placeholder="من"
            value={minPrice}
            onChange={(e) => updateFilter("min_price", e.target.value)}
            className="input-field text-sm"
          />
          <input
            type="number"
            min="0"
            placeholder="إلى"
            value={maxPrice}
            onChange={(e) => updateFilter("max_price", e.target.value)}
            className="input-field text-sm"
          />
        </div>
      </div>

      {/* Special Offers toggle */}
      <label className="flex cursor-pointer items-center gap-2.5 rounded-xl bg-cream/70 p-3 text-sm font-semibold">
        <input
          type="checkbox"
          checked={onSale}
          onChange={(e) => updateFilter("on_sale", e.target.checked ? "true" : "")}
          className="h-4 w-4 accent-forest"
        />
        <span>المنتجات ذات العروض والخصومات فقط</span>
      </label>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8 rounded-3xl bg-forest px-6 py-8 text-white sm:px-10">
        <h1 className="text-3xl font-extrabold">متجر النباتات ومستلزمات الحدائق</h1>
        <p className="mt-2 text-sm text-white/80">
          اكتشف مجموعتنا المختارة من النباتات الداخلية والخارجية والأشجار ومستلزمات العناية بالحدائق.
        </p>

        {/* Search + Sort bar */}
        <div className="mt-6 flex flex-col gap-3 md:flex-row">
          <form onSubmit={handleSearchSubmit} className="flex flex-1 gap-2">
            <div className="relative flex-1">
              <Search className="absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-dark-text/45" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="ابحث باسم النبات أو الشجرة..."
                className="w-full rounded-xl bg-white py-2.5 pl-4 pr-10 text-sm text-dark-text focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-sage px-5 py-2.5 text-sm font-bold text-forest-dark transition hover:bg-white"
            >
              بحث
            </button>
          </form>

          <div className="flex items-center gap-2">
            <select
              value={ordering}
              onChange={(e) => updateFilter("ordering", e.target.value)}
              className="rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-dark-text focus:outline-none"
            >
              <option value="-created_at">الأحدث أولاً</option>
              <option value="effective_sort_price">السعر: من الأقل للأعلى</option>
              <option value="-effective_sort_price">السعر: من الأعلى للأقل</option>
            </select>

            <button
              type="button"
              onClick={() => setShowMobileFilters(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2.5 text-sm font-semibold text-white lg:hidden"
            >
              <SlidersHorizontal className="h-4 w-4" />
              تصفية
            </button>
          </div>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-4">
        {/* Sidebar Desktop */}
        <aside className="hidden lg:block">
          <div className="card-surface sticky top-24 p-5">{FilterPanel}</div>
        </aside>

        {/* Products Grid */}
        <div className="lg:col-span-3">
          <div className="mb-4 flex items-center justify-between text-sm text-dark-text/70">
            <span>إجمالي النتائج: {totalCount} منتج</span>
          </div>

          {isLoading ? (
            <LoadingState message="جاري تحميل المنتجات..." />
          ) : isError ? (
            <ErrorState onRetry={() => refetch()} />
          ) : products.length === 0 ? (
            <EmptyState
              title="لا توجد منتجات مطابقة"
              description="جرب تغيير معايير البحث أو إزالة بعض الفلاتر لعرض جميع النباتات المتاحة."
              actionLabel="عرض كل المنتجات"
              onAction={resetFilters}
            />
          ) : (
            <>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {products.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onQuickView={setQuickViewProduct}
                  />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="mt-10 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => updateFilter("page", String(page - 1))}
                    className="btn-secondary px-4 py-2 text-sm disabled:opacity-45"
                  >
                    السابق
                  </button>
                  {Array.from({ length: totalPages }).map((_, i) => {
                    const p = i + 1;
                    return (
                      <button
                        key={p}
                        type="button"
                        onClick={() => updateFilter("page", String(p))}
                        className={`h-10 w-10 rounded-xl text-sm font-bold transition ${
                          p === page
                            ? "bg-forest text-white"
                            : "bg-white text-dark-text hover:bg-sage-light/40"
                        }`}
                      >
                        {p}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => updateFilter("page", String(page + 1))}
                    className="btn-secondary px-4 py-2 text-sm disabled:opacity-45"
                  >
                    التالي
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filters Drawer */}
      {showMobileFilters && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/45 lg:hidden"
          onClick={() => setShowMobileFilters(false)}
        >
          <div
            className="h-full w-80 overflow-y-auto bg-white p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex justify-end">
              <button
                type="button"
                onClick={() => setShowMobileFilters(false)}
                className="rounded-lg p-1.5 text-dark-text hover:bg-cream"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {FilterPanel}
          </div>
        </div>
      )}

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
}
