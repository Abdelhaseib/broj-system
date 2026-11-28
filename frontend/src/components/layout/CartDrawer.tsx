import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { Link } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { useSettings } from "../../context/SettingsContext";

export function CartDrawer() {
  const { cart, isDrawerOpen, closeDrawer, updateQuantity, removeItem } = useCart();
  const { settings } = useSettings();

  if (!isDrawerOpen) return null;

  const items = cart?.items || [];

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs" onClick={closeDrawer}>
      <div
        className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-forest/10 px-5 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-forest" />
            <h2 className="text-lg font-extrabold text-forest">
              سلة التسوق ({cart?.total_items ?? 0})
            </h2>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            className="rounded-full p-1.5 text-dark-text/70 hover:bg-cream"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-cream text-3xl">
                🪴
              </div>
              <p className="font-bold text-forest">سلة التسوق فارغة</p>
              <p className="mt-1 text-sm text-dark-text/65">
                تصفح متجرنا وأضف أجمل النباتات لحديقتك ومنزلك.
              </p>
              <Link
                to="/shop"
                onClick={closeDrawer}
                className="btn-primary mt-5 text-sm"
              >
                تسوق الآن
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-3 rounded-2xl border border-forest/10 bg-cream/40 p-3"
                >
                  <img
                    src={
                      item.product_detail.primary_image ||
                      "https://images.unsplash.com/photo-1545241047-6083a3684587?auto=format&fit=crop&w=400&q=80"
                    }
                    alt={item.product_detail.name}
                    className="h-20 w-20 rounded-xl object-cover"
                  />
                  <div className="flex flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/products/${item.product_detail.slug}`}
                        onClick={closeDrawer}
                        className="text-sm font-bold text-dark-text hover:text-forest"
                      >
                        {item.product_detail.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        className="text-red-500 hover:text-red-700"
                        aria-label="حذف"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <span className="mt-1 text-xs text-dark-text/65">
                      {Number(item.unit_price).toLocaleString("ar-EG")} {settings.currency_symbol}
                    </span>

                    <div className="mt-auto flex items-center justify-between pt-2">
                      <div className="flex items-center gap-1 rounded-lg border border-forest/15 bg-white px-1.5 py-0.5">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="p-1 text-forest hover:bg-cream rounded"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-[24px] text-center text-xs font-bold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="p-1 text-forest hover:bg-cream rounded"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <span className="text-sm font-extrabold text-forest">
                        {Number(item.line_total).toLocaleString("ar-EG")} {settings.currency_symbol}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {items.length > 0 && cart && (
          <div className="border-t border-forest/10 bg-cream/60 p-5">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between">
                <span className="text-dark-text/75">المجموع الفرعي</span>
                <span className="font-bold">
                  {Number(cart.subtotal).toLocaleString("ar-EG")} {settings.currency_symbol}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-dark-text/75">رسوم التوصيل</span>
                <span className="font-bold">
                  {Number(cart.shipping_fee) === 0
                    ? "مجاني"
                    : `${Number(cart.shipping_fee).toLocaleString("ar-EG")} ${settings.currency_symbol}`}
                </span>
              </div>
              <div className="flex justify-between border-t border-forest/10 pt-2 text-base font-extrabold text-forest">
                <span>الإجمالي</span>
                <span>
                  {Number(cart.total_amount).toLocaleString("ar-EG")} {settings.currency_symbol}
                </span>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <Link
                to="/cart"
                onClick={closeDrawer}
                className="btn-secondary py-2.5 text-sm"
              >
                عرض السلة
              </Link>
              <Link
                to="/checkout"
                onClick={closeDrawer}
                className="btn-primary py-2.5 text-sm"
              >
                إتمام الشراء
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
