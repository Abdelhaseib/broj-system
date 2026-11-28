import React, { createContext, useContext } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "../api/endpoints";
import type { WebsiteSettings } from "../types";

const DEFAULT_SETTINGS: WebsiteSettings = {
  id: 1,
  company_name: "مروج لتنسيق الحدائق والنباتات",
  tagline: "خبرة تمتد في عالم النباتات وتصميم الحدائق",
  display_logo: "",
  hero_headline: "حوّل مساحتك إلى جنة خضراء",
  hero_description:
    "نوفر لك أرقى تشكيلة من النباتات الداخلية والخارجية وأشجار الزينة والفاكهة، مع خدمات تصميم وتنسيق الحدائق بأعلى معايير الجودة والاحترافية.",
  display_hero_image:
    "https://images.unsplash.com/photo-1558904541-efa843a96f01?auto=format&fit=crop&w=1800&q=80",
  about_intro: "",
  about_vision: "",
  about_mission: "",
  about_values: "",
  about_experience_years: 12,
  phone: "+201001234567",
  whatsapp_number: "201001234567",
  email: "info@murooj-gardens.com",
  address: "التجمع الخامس، القاهرة الجديدة، مصر",
  working_hours: "يومياً من 9 صباحاً حتى 10 مساءً",
  google_maps_embed_url: "https://www.google.com/maps?q=New+Cairo,Egypt&output=embed",
  facebook_url: "",
  instagram_url: "",
  twitter_url: "",
  youtube_url: "",
  currency_code: "EGP",
  currency_symbol: "ج.م",
  delivery_fee: "60.00",
  free_delivery_threshold: "1500.00",
  enable_cod: true,
  enable_fawry: true,
};

const SettingsContext = createContext<{
  settings: WebsiteSettings;
  isLoading: boolean;
}>({
  settings: DEFAULT_SETTINGS,
  isLoading: false,
});

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const { data, isLoading } = useQuery({
    queryKey: ["website-settings"],
    queryFn: api.getSettings,
    staleTime: 60 * 1000,
  });

  return (
    <SettingsContext.Provider
      value={{
        settings: data || DEFAULT_SETTINGS,
        isLoading,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  return useContext(SettingsContext);
}
