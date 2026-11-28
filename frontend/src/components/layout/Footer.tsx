import {
  Facebook,
  Instagram,
  Leaf,
  Mail,
  MapPin,
  Phone,
  Twitter,
  Youtube,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useSettings } from "../../context/SettingsContext";

export function Footer() {
  const { settings } = useSettings();

  return (
    <footer className="border-t border-forest/10 bg-forest text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        {/* Company Info */}
        <div>
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10">
              <Leaf className="h-6 w-6 text-sage" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold">{settings.company_name}</h3>
              <p className="text-xs text-white/70">{settings.tagline}</p>
            </div>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-white/80">
            وجهتك المتكاملة لشراء أجود النباتات الطبيعية وأشجار الزينة والفاكهة، وتنفيذ مشاريع تنسيق الحدائق باحترافية وجودة عالية.
          </p>
          <div className="mt-5 flex items-center gap-3">
            {settings.facebook_url && (
              <a
                href={settings.facebook_url}
                target="_blank"
                rel="noreferrer"
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 transition hover:bg-sage"
                aria-label="فيسبوك"
              >
                <Facebook className="h-4 w-4" />
              </a>
            )}
            {settings.instagram_url && (
              <a
                href={settings.instagram_url}
                target="_blank"
                rel="noreferrer"
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 transition hover:bg-sage"
                aria-label="إنستغرام"
              >
                <Instagram className="h-4 w-4" />
              </a>
            )}
            {settings.twitter_url && (
              <a
                href={settings.twitter_url}
                target="_blank"
                rel="noreferrer"
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 transition hover:bg-sage"
                aria-label="تويتر"
              >
                <Twitter className="h-4 w-4" />
              </a>
            )}
            {settings.youtube_url && (
              <a
                href={settings.youtube_url}
                target="_blank"
                rel="noreferrer"
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 transition hover:bg-sage"
                aria-label="يوتيوب"
              >
                <Youtube className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>

        {/* Useful Links */}
        <div>
          <h4 className="text-base font-bold text-sage">روابط مهمة</h4>
          <ul className="mt-4 space-y-2.5 text-sm text-white/80">
            <li>
              <Link to="/shop" className="hover:text-white transition">
                متجر النباتات والمنتجات
              </Link>
            </li>
            <li>
              <Link to="/services" className="hover:text-white transition">
                خدمات تنسيق الحدائق
              </Link>
            </li>
            <li>
              <Link to="/track-order" className="hover:text-white transition">
                تتبع حالة الطلب
              </Link>
            </li>
            <li>
              <Link to="/about" className="hover:text-white transition">
                من نحن ومعرض الأعمال
              </Link>
            </li>
            <li>
              <Link to="/contact" className="hover:text-white transition">
                تواصل معنا
              </Link>
            </li>
            <li>
              <Link to="/admin/login" className="hover:text-white transition">
                دخول لوحة الإدارة
              </Link>
            </li>
          </ul>
        </div>

        {/* Categories */}
        <div>
          <h4 className="text-base font-bold text-sage">الأقسام الرئيسية</h4>
          <ul className="mt-4 space-y-2.5 text-sm text-white/80">
            <li>
              <Link to="/shop?category=indoor-plants" className="hover:text-white">
                نباتات داخلية
              </Link>
            </li>
            <li>
              <Link to="/shop?category=outdoor-plants" className="hover:text-white">
                نباتات خارجية
              </Link>
            </li>
            <li>
              <Link to="/shop?category=ornamental-trees" className="hover:text-white">
                أشجار الزينة
              </Link>
            </li>
            <li>
              <Link to="/shop?category=fruit-trees" className="hover:text-white">
                أشجار الفاكهة
              </Link>
            </li>
            <li>
              <Link to="/shop?category=flowering-plants" className="hover:text-white">
                نباتات مزهرة
              </Link>
            </li>
            <li>
              <Link to="/shop?category=gardening-supplies" className="hover:text-white">
                مستلزمات الحدائق
              </Link>
            </li>
          </ul>
        </div>

        {/* Contact Info */}
        <div>
          <h4 className="text-base font-bold text-sage">بيانات التواصل</h4>
          <ul className="mt-4 space-y-3 text-sm text-white/80">
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sage" />
              <span>{settings.address}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-sage" />
              <span dir="ltr">{settings.phone}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 shrink-0 text-sage" />
              <span>{settings.email}</span>
            </li>
            <li className="text-xs text-white/65">{settings.working_hours}</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 py-5 text-center text-xs text-white/70">
        © {new Date().getFullYear()} {settings.company_name}. جميع الحقوق محفوظة.
      </div>
    </footer>
  );
}
