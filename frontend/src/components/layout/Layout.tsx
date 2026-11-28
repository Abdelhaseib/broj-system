import { CheckCircle2, X } from "lucide-react";
import { useCart } from "../../context/CartContext";
import { CartDrawer } from "./CartDrawer";
import { Footer } from "./Footer";
import { Navbar } from "./Navbar";

export function Layout({ children }: { children: React.ReactNode }) {
  const { toastMessage, clearToast } = useCart();

  return (
    <div className="flex min-h-screen flex-col bg-cream text-dark-text">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <CartDrawer />

      {toastMessage && (
        <div className="fixed bottom-5 left-5 z-50 flex items-center gap-3 rounded-2xl bg-forest px-4 py-3 text-sm font-semibold text-white shadow-xl">
          <CheckCircle2 className="h-5 w-5 text-sage" />
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={clearToast}
            className="rounded p-0.5 text-white/70 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
