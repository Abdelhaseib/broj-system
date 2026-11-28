import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import {
  Clock,
  Facebook,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from "lucide-react";
import { api } from "../api/endpoints";
import { extractErrorMessage } from "../api/client";
import { useSettings } from "../context/SettingsContext";

export function ContactPage() {
  const { settings } = useSettings();
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    subject: "",
    message: "",
  });
  const [statusMsg, setStatusMsg] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const mutation = useMutation({
    mutationFn: api.submitContactMessage,
    onSuccess: (res) => {
      setStatusMsg({ type: "success", text: res.message });
      setForm({ name: "", phone: "", email: "", subject: "", message: "" });
    },
    onError: (err) => {
      setStatusMsg({
        type: "error",
        text: extractErrorMessage(err, "تعذر إرسال الرسالة."),
      });
    },
  });

  const whatsappLink = `https://wa.me/${settings.whatsapp_number.replace(/[^0-9]/g, "")}`;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="text-center">
        <h1 className="text-3xl font-extrabold text-forest sm:text-4xl">تواصل معنا</h1>
        <p className="mt-2 text-sm text-dark-text/70">
          فريقنا جاهز للإجابة على جميع استفساراتكم حول النباتات وطلبات تنسيق الحدائق.
        </p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-3">
        {/* Info Cards */}
        <div className="space-y-4">
          <div className="card-surface p-6">
            <h2 className="text-lg font-extrabold text-forest">معلومات الاتصال</h2>
            <ul className="mt-4 space-y-4 text-sm">
              <li className="flex items-start gap-3">
                <Phone className="mt-0.5 h-5 w-5 text-forest" />
                <div>
                  <span className="block text-xs text-dark-text/60">الهاتف</span>
                  <span className="font-bold" dir="ltr">
                    {settings.phone}
                  </span>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 text-forest" />
                <div>
                  <span className="block text-xs text-dark-text/60">البريد الإلكتروني</span>
                  <span className="font-bold">{settings.email}</span>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 text-forest" />
                <div>
                  <span className="block text-xs text-dark-text/60">العنوان</span>
                  <span className="font-bold">{settings.address}</span>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="mt-0.5 h-5 w-5 text-forest" />
                <div>
                  <span className="block text-xs text-dark-text/60">ساعات العمل</span>
                  <span className="font-bold">{settings.working_hours}</span>
                </div>
              </li>
            </ul>

            <a
              href={whatsappLink}
              target="_blank"
              rel="noreferrer"
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-700"
            >
              <MessageCircle className="h-5 w-5" />
              تواصل مباشرة عبر واتساب
            </a>

            <div className="mt-5 flex items-center gap-3 border-t border-forest/10 pt-4">
              {settings.facebook_url && (
                <a
                  href={settings.facebook_url}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-xl bg-cream p-2.5 text-forest hover:bg-sage-light/50"
                >
                  <Facebook className="h-5 w-5" />
                </a>
              )}
              {settings.instagram_url && (
                <a
                  href={settings.instagram_url}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-xl bg-cream p-2.5 text-forest hover:bg-sage-light/50"
                >
                  <Instagram className="h-5 w-5" />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="card-surface p-6 sm:p-8 lg:col-span-2">
          <h2 className="text-xl font-extrabold text-forest">أرسل لنا رسالة</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setStatusMsg(null);
              mutation.mutate(form);
            }}
            className="mt-5 grid gap-4 sm:grid-cols-2"
          >
            <div>
              <label className="mb-1.5 block text-sm font-bold">الاسم الكامل *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-bold">رقم الهاتف</label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="input-field"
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
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-bold">الموضوع *</label>
              <input
                type="text"
                required
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                className="input-field"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-bold">الرسالة *</label>
              <textarea
                required
                rows={4}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                className="input-field"
              />
            </div>

            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={mutation.isPending}
                className="btn-primary w-full py-3"
              >
                <Send className="h-4 w-4" />
                {mutation.isPending ? "جاري الإرسال..." : "إرسال الرسالة"}
              </button>
            </div>

            {statusMsg && (
              <div
                className={`sm:col-span-2 rounded-xl p-4 text-sm font-semibold ${
                  statusMsg.type === "success"
                    ? "bg-emerald-50 text-emerald-800"
                    : "bg-red-50 text-red-800"
                }`}
              >
                {statusMsg.text}
              </div>
            )}
          </form>
        </div>
      </div>

      {/* Google Maps Integration */}
      <div className="card-surface mt-10 overflow-hidden">
        <div className="border-b border-forest/10 px-6 py-4">
          <h3 className="font-extrabold text-forest">موقعنا على الخريطة</h3>
        </div>
        <div className="h-80 w-full bg-cream-dark">
          {settings.google_maps_embed_url ? (
            <iframe
              title="موقع الشركة"
              src={settings.google_maps_embed_url}
              className="h-full w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-dark-text/60">
              خريطة جوجل ({settings.address})
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
