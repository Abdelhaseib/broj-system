import { Eye, Heart, ShoppingCart, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { useSettings } from "../../context/SettingsContext";
import { useWishlist } from "../../context/WishlistContext";
import type { Product } from "../../types";

interface ProductCardProps {
  product: Product;
  onQuickView?: (product: Product) => void;
}

export function ProductCard({ product, onQuickView }: ProductCardProps) {
  const { addToCart } = useCart();
  const { settings } = useSettings();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const wished = isWishlisted(product.id);

  const fallbackImage =
    "https://images.unsplash.com/photo-1545241047-6083a3684587?auto=format&fit=crop&w=800&q=80";

  return (
    <div className="group card-surface flex flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-soft">
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden bg-cream-dark">
        <Link to={`/products/${product.slug}`} className="block h-full w-full">
          <img
            src={product.primary_image || fallbackImage}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        </Link>

        {/* Badges */}
        <div className="absolute right-3 top-3 flex flex-col gap-1.5">
          {product.discount_percentage > 0 && (
            <span className="rounded-lg bg-red-600 px-2.5 py-1 text-xs font-bold text-white shadow">
              خصم {product.discount_percentage}%
            </span>
          )}
          {product.is_featured && (
            <span className="inline-flex items-center gap-1 rounded-lg bg-forest/90 px-2.5 py-1 text-xs font-semibold text-white">
              <Sparkles className="h-3 w-3" /> مميز
            </span>
          )}
        </div>

        {/* Action icons */}
        <div className="absolute left-3 top-3 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => toggleWishlist(product.id)}
            aria-label="إضافة للمفضلة"
            className={`flex h-9 w-9 items-center justify-center rounded-full bg-white/95 shadow transition hover:scale-105 ${
              wished ? "text-red-600" : "text-dark-text/70 hover:text-forest"
            }`}
          >
            <Heart className={`h-4 w-4 ${wished ? "fill-current" : ""}`} />
          </button>
          {onQuickView && (
            <button
              type="button"
              onClick={() => onQuickView(product)}
              aria-label="نظرة سريعة"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-dark-text/70 shadow transition hover:scale-105 hover:text-forest"
            >
              <Eye className="h-4 w-4" />
            </button>
          )}
        </div>

        {!product.is_in_stock && (
          <div className="absolute inset-x-0 bottom-0 bg-dark-text/75 py-1.5 text-center text-xs font-semibold text-white">
            غير متوفر حالياً
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-xs text-dark-text/60">
          <span className="rounded-md bg-sage-light/40 px-2 py-0.5 font-medium text-forest">
            {product.category_name}
          </span>
          <span
            className={`font-semibold ${
              product.is_in_stock ? "text-emerald-700" : "text-red-600"
            }`}
          >
            {product.is_in_stock ? "متوفر" : "نفد المخزون"}
          </span>
        </div>

        <Link
          to={`/products/${product.slug}`}
          className="mt-2.5 line-clamp-2 text-base font-bold text-dark-text transition hover:text-forest"
        >
          {product.name}
        </Link>

        {/* Price */}
        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-lg font-extrabold text-forest">
            {Number(product.effective_price).toLocaleString("ar-EG")} {settings.currency_symbol}
          </span>
          {product.discount_price && (
            <span className="text-sm text-dark-text/45 line-through">
              {Number(product.regular_price).toLocaleString("ar-EG")} {settings.currency_symbol}
            </span>
          )}
        </div>

        {/* Buttons */}
        <div className="mt-auto flex items-center gap-2 pt-4">
          <button
            type="button"
            disabled={!product.is_in_stock}
            onClick={() => addToCart(product.id, 1)}
            className="btn-primary flex-1 px-3 py-2.5 text-sm"
          >
            <ShoppingCart className="h-4 w-4" />
            أضف للسلة
          </button>
          <Link
            to={`/products/${product.slug}`}
            className="btn-secondary px-3 py-2.5 text-sm"
          >
            التفاصيل
          </Link>
        </div>
      </div>
    </div>
  );
}
