export interface User {
  id: number;
  email: string;
  full_name: string;
  phone: string;
  role: "admin" | "staff" | "customer";
  is_staff: boolean;
  is_active: boolean;
  created_at: string;
  profile?: {
    phone: string;
    governorate: string;
    city: string;
    notes: string;
  };
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  image?: string | null;
  image_url?: string;
  display_image: string;
  is_active: boolean;
  display_order: number;
  products_count: number;
}

export interface ProductImage {
  id: number;
  image?: string | null;
  image_url?: string;
  url: string;
  alt_text: string;
  is_primary: boolean;
  sort_order: number;
}

export interface PlantCareInformation {
  plant_type: string;
  plant_size: string;
  sunlight_requirements: string;
  watering_requirements: string;
  soil_type: string;
  humidity_level: string;
  care_instructions: string;
}

export interface Review {
  id: number;
  product: number | null;
  author_name: string;
  author_city: string;
  rating: number;
  comment: string;
  is_testimonial: boolean;
  created_at: string;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  sku: string;
  category: number;
  category_name: string;
  category_slug: string;
  description: string;
  regular_price: string;
  discount_price: string | null;
  effective_price: string;
  discount_percentage: number;
  stock_quantity: number;
  is_in_stock: boolean;
  product_type:
    | "indoor"
    | "outdoor"
    | "ornamental_tree"
    | "fruit_tree"
    | "flowering"
    | "gardening_supply";
  is_indoor: boolean;
  is_outdoor: boolean;
  is_featured: boolean;
  is_active: boolean;
  primary_image: string;
  images: ProductImage[];
  care_info?: PlantCareInformation;
  average_rating: number;
  reviews_count: number;
  created_at: string;
  reviews?: Review[];
  related_products?: Product[];
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface ServiceItem {
  id: number;
  name: string;
  slug: string;
  short_description: string;
  description: string;
  features: string[];
  image?: string | null;
  image_url?: string;
  display_image: string;
  is_active: boolean;
  display_order: number;
}

export interface ServiceInquiry {
  id: number;
  service: number | null;
  service_type: string;
  customer_name: string;
  phone: string;
  email: string;
  location: string;
  project_description: string;
  image_url: string;
  status: string;
  status_display: string;
  admin_notes: string;
  created_at: string;
}

export interface ProjectGalleryItem {
  id: number;
  title: string;
  location: string;
  category_label: string;
  description: string;
  display_image: string;
}

export interface CartItem {
  id: number;
  product: number;
  product_detail: Product;
  quantity: number;
  unit_price: string;
  line_total: string;
}

export interface Cart {
  id: number;
  items: CartItem[];
  total_items: number;
  subtotal: string;
  shipping_fee: string;
  total_amount: string;
}

export type OrderStatusCode =
  | "new"
  | "under_review"
  | "confirmed"
  | "preparing"
  | "shipped"
  | "delivered"
  | "cancelled";

export interface OrderItem {
  id: number;
  product: number | null;
  product_name: string;
  product_image: string;
  unit_price: string;
  quantity: number;
  line_total: string;
}

export interface PaymentInfo {
  id: number;
  method: "cod" | "fawry";
  method_display: string;
  amount: string;
  currency: string;
  status: string;
  status_display: string;
  merchant_ref_number: string;
  gateway_reference: string;
  payment_url: string;
  verified_at: string | null;
}

export interface Order {
  id: number;
  order_number: string;
  full_name: string;
  phone: string;
  email: string;
  governorate: string;
  city: string;
  full_address: string;
  notes: string;
  subtotal: string;
  shipping_fee: string;
  total_amount: string;
  currency: string;
  status: OrderStatusCode;
  status_display: string;
  payment_method: "cod" | "fawry";
  payment_method_display: string;
  payment_status: "pending" | "paid" | "failed" | "refunded";
  payment_status_display: string;
  items: OrderItem[];
  payment?: PaymentInfo;
  created_at: string;
  updated_at: string;
}

export interface WebsiteSettings {
  id: number;
  company_name: string;
  tagline: string;
  logo?: string | null;
  logo_url?: string;
  display_logo: string;
  hero_headline: string;
  hero_description: string;
  hero_image?: string | null;
  hero_image_url?: string;
  display_hero_image: string;
  about_intro: string;
  about_vision: string;
  about_mission: string;
  about_values: string;
  about_experience_years: number;
  phone: string;
  whatsapp_number: string;
  email: string;
  address: string;
  working_hours: string;
  google_maps_embed_url: string;
  facebook_url: string;
  instagram_url: string;
  twitter_url: string;
  youtube_url: string;
  currency_code: string;
  currency_symbol: string;
  delivery_fee: string;
  free_delivery_threshold: string;
  enable_cod: boolean;
  enable_fawry: boolean;
}

export interface HomepageBanner {
  id: number;
  title: string;
  subtitle: string;
  badge_text: string;
  cta_text: string;
  cta_link: string;
  image?: string | null;
  image_url?: string;
  display_image: string;
  is_active: boolean;
  display_order: number;
}

export interface AdminDashboardData {
  kpis: {
    total_sales: number;
    total_orders: number;
    total_products: number;
    total_customers: number;
    pending_orders: number;
    pending_inquiries: number;
  };
  low_stock_products: Product[];
  recent_orders: Order[];
  sales_chart: {
    date: string;
    label: string;
    sales: number;
    orders: number;
  }[];
  status_breakdown: {
    status: OrderStatusCode;
    label: string;
    count: number;
  }[];
}

export interface AdminCustomer {
  id: number;
  email: string;
  full_name: string;
  phone: string;
  is_active: boolean;
  created_at: string;
  orders_count: number;
  total_spent: string;
}
