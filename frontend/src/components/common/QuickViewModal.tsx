import { Droplets, ShoppingCart, Sun, X } from "lucide-react";
import { Link } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { useSettings } from "../../context/SettingsContext";
import type { Product } from "../../types";

export function QuickViewModal({
  product,
  onClose,
}: {
  product: Product | null;
  onClose: () => void;
}) {
  const { addToCart } = useCart();
  const { settings } = useSettings();

  if (!product) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative grid max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl md:grid-cols-2 md:gap-6"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute left-4 top-4 rounded-full bg-cream p-2 text-dark-text hover:bg-cream-dark"
          aria-label="إغلاق"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="aspect-square overflow-hidden rounded-2xl bg-cream">
          <img
            src={
              product.primary_image ||
              "https://images.unsplash.com/photo-1545241047-6083a3684587?auto=format&fit=crop&w=800&q=80"
            }
            alt={product.name}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="mt-4 flex flex-col md:mt-0">
          <span className="w-fit rounded-lg bg-sage-light/40 px-3 py-1 text-xs font-semibold text-forest">
            {product.category_name}
          </span>
          <h3 className="mt-3 text-xl font-extrabold text-forest">{product.name}</h3>

          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-forest">
              {Number(product.effective_price).toLocaleString("ar-EG")} {settings.currency_symbol}
            </span>
            {product.discount_price && (
              <span className="text-sm text-dark-text/45 line-through">
                {Number(product.regular_price).toLocaleString("ar-EG")} {settings.currency_symbol}
              </span>
            )}
          </div>

          <p className="mt-3 line-clamp-4 text-sm leading-relaxed text-dark-text/80">
            {product.description}
          </p>

          {product.care_info && (
            <div className="mt-4 space-y-2 rounded-2xl bg-cream p-3.5 text-xs">
              {product.care_info.sunlight_requirements && (
                <div className="flex items-center gap-2">
                  <Sun className="h-4 w-4 text-amber-600" />
                  <span>{product.care_info.sunlight_requirements}</span>
                </div>
              )}
              {product.care_info.watering_requirements && (
                <div className="flex items-center gap-2">
                  <Droplets className="h-4 w-4 text-sky-600" />
                  <span>{product.care_info.watering_requirements}</span>
                </div>
              )}
            </div>
          )}

          <div className="mt-auto flex flex-wrap gap-3 pt-6">
            <button
              type="button"
              disabled={!product.is_in_stock}
              onClick={async () => {
                await addToCart(product.id, 1);
                onClose();
              }}
              className="btn-primary flex-1"
            >
              <ShoppingCart className="h-4 w-4" />
              أضف إلى السلة
            </button>
            <Link
              to={`/products/${product.slug}`}
              onClick={onClose}
              className="btn-secondary"
            >
              عرض الصفحة الكاملة
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
