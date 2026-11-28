import { apiClient } from "./client";
import type {
  AdminCustomer,
  AdminDashboardData,
  Cart,
  Category,
  HomepageBanner,
  Order,
  PaginatedResponse,
  Product,
  ProjectGalleryItem,
  Review,
  ServiceInquiry,
  ServiceItem,
  User,
  WebsiteSettings,
} from "../types";

export const api = {
  // Settings & Public Content
  getSettings: () => apiClient.get<WebsiteSettings>("/settings/").then((r) => r.data),
  updateSettings: (data: FormData | Partial<WebsiteSettings>) =>
    apiClient
      .patch<WebsiteSettings>("/settings/", data, {
        headers: data instanceof FormData ? { "Content-Type": "multipart/form-data" } : undefined,
      })
      .then((r) => r.data),
  getBanners: (all = false) =>
    apiClient
      .get<HomepageBanner[]>("/banners/", { params: all ? { all: "true" } : undefined })
      .then((r) => r.data),
  createBanner: (data: FormData) =>
    apiClient
      .post<HomepageBanner>("/banners/", data, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then((r) => r.data),
  updateBanner: (id: number, data: FormData) =>
    apiClient
      .patch<HomepageBanner>(`/banners/${id}/`, data, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then((r) => r.data),
  deleteBanner: (id: number) => apiClient.delete(`/banners/${id}/`),

  subscribeNewsletter: (email: string) =>
    apiClient.post<{ message: string }>("/newsletter/subscribe/", { email }).then((r) => r.data),
  submitContactMessage: (payload: {
    name: string;
    phone: string;
    email: string;
    subject: string;
    message: string;
  }) => apiClient.post<{ message: string }>("/contact-messages/", payload).then((r) => r.data),

  // Auth
  login: (email: string, password: string) =>
    apiClient
      .post<{ user: User; access: string; refresh: string }>("/auth/login/", { email, password })
      .then((r) => r.data),
  adminLogin: (email: string, password: string) =>
    apiClient
      .post<{ user: User; access: string; refresh: string }>("/auth/admin/login/", {
        email,
        password,
      })
      .then((r) => r.data),
  register: (payload: {
    email: string;
    full_name: string;
    phone: string;
    password: string;
    password_confirm: string;
  }) =>
    apiClient
      .post<{ user: User; access: string; refresh: string }>("/auth/register/", payload)
      .then((r) => r.data),
  logout: (refresh: string | null) =>
    apiClient.post("/auth/logout/", { refresh }).then((r) => r.data),
  getProfile: () => apiClient.get<User>("/auth/profile/").then((r) => r.data),
  updateProfile: (payload: Record<string, unknown>) =>
    apiClient.patch<User>("/auth/profile/", payload).then((r) => r.data),

  // Categories
  getCategories: (all = false) =>
    apiClient
      .get<Category[]>("/categories/", { params: all ? { all: "true" } : undefined })
      .then((r) => r.data),
  createCategory: (data: FormData) =>
    apiClient
      .post<Category>("/categories/", data, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then((r) => r.data),
  updateCategory: (id: number, data: FormData) =>
    apiClient
      .patch<Category>(`/categories/${id}/`, data, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then((r) => r.data),
  deleteCategory: (id: number) => apiClient.delete(`/categories/${id}/`),

  // Products
  getProducts: (params?: Record<string, unknown>) =>
    apiClient.get<PaginatedResponse<Product>>("/products/", { params }).then((r) => r.data),
  getProductBySlug: (slug: string) =>
    apiClient.get<Product>(`/products/by-slug/${encodeURIComponent(slug)}/`).then((r) => r.data),
  getProductById: (id: number) =>
    apiClient.get<Product>(`/products/${id}/`).then((r) => r.data),
  createProduct: (data: FormData) =>
    apiClient
      .post<Product>("/products/", data, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then((r) => r.data),
  updateProduct: (id: number, data: FormData) =>
    apiClient
      .patch<Product>(`/products/${id}/`, data, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then((r) => r.data),
  deleteProduct: (id: number) => apiClient.delete(`/products/${id}/`),
  deleteProductImage: (productId: number, imageId: number) =>
    apiClient.delete(`/products/${productId}/images/${imageId}/`),
  setPrimaryProductImage: (productId: number, imageId: number) =>
    apiClient.post(`/products/${productId}/images/${imageId}/set-primary/`),

  // Reviews & Testimonials
  getTestimonials: () =>
    apiClient
      .get<PaginatedResponse<Review>>("/reviews/", { params: { testimonials: "true" } })
      .then((r) => r.data.results),
  createReview: (payload: {
    product: number;
    author_name: string;
    author_city?: string;
    rating: number;
    comment: string;
  }) => apiClient.post<Review>("/reviews/", payload).then((r) => r.data),

  // Services & Gallery
  getServices: (all = false) =>
    apiClient
      .get<ServiceItem[]>("/services/", { params: all ? { all: "true" } : undefined })
      .then((r) => r.data),
  createService: (data: FormData) =>
    apiClient
      .post<ServiceItem>("/services/", data, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then((r) => r.data),
  updateService: (id: number, data: FormData) =>
    apiClient
      .patch<ServiceItem>(`/services/${id}/`, data, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then((r) => r.data),
  deleteService: (id: number) => apiClient.delete(`/services/${id}/`),
  submitServiceInquiry: (data: FormData) =>
    apiClient
      .post<{ message: string; inquiry: ServiceInquiry }>("/service-inquiries/", data, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then((r) => r.data),
  getServiceInquiries: (status?: string) =>
    apiClient
      .get<PaginatedResponse<ServiceInquiry>>("/service-inquiries/", {
        params: status ? { status } : undefined,
      })
      .then((r) => r.data),
  updateServiceInquiry: (id: number, payload: { status?: string; admin_notes?: string }) =>
    apiClient.patch<ServiceInquiry>(`/service-inquiries/${id}/`, payload).then((r) => r.data),
  getProjectsGallery: () =>
    apiClient.get<ProjectGalleryItem[]>("/projects-gallery/").then((r) => r.data),

  // Cart & Checkout
  getCart: () => apiClient.get<Cart>("/cart/").then((r) => r.data),
  addToCart: (product_id: number, quantity = 1) =>
    apiClient.post<Cart>("/cart/add/", { product_id, quantity }).then((r) => r.data),
  updateCartItem: (itemId: number, quantity: number) =>
    apiClient.patch<Cart>(`/cart/items/${itemId}/`, { quantity }).then((r) => r.data),
  removeCartItem: (itemId: number) =>
    apiClient.delete<Cart>(`/cart/items/${itemId}/`).then((r) => r.data),
  checkout: (payload: {
    full_name: string;
    phone: string;
    email: string;
    governorate: string;
    city: string;
    full_address: string;
    notes?: string;
    payment_method: "cod" | "fawry";
    save_address?: boolean;
  }) =>
    apiClient
      .post<{
        order: Order;
        payment_required: boolean;
        payment_url?: string;
        payment_error?: string;
        message: string;
      }>("/checkout/", payload)
      .then((r) => r.data),
  verifyFawryReturn: (order_number: string) =>
    apiClient.post<Order>("/payments/fawry/verify/", { order_number }).then((r) => r.data),
  trackOrder: (order_number: string, phone: string) =>
    apiClient
      .get<Order>("/orders/track/", { params: { order_number, phone } })
      .then((r) => r.data),
  getMyOrders: () =>
    apiClient.get<PaginatedResponse<Order>>("/orders/my/").then((r) => r.data),

  // Admin Dashboard, Orders, Customers
  getAdminDashboard: () =>
    apiClient.get<AdminDashboardData>("/admin/dashboard/").then((r) => r.data),
  getAdminOrders: (params?: Record<string, unknown>) =>
    apiClient.get<PaginatedResponse<Order>>("/admin/orders/", { params }).then((r) => r.data),
  updateAdminOrderStatus: (
    orderId: number,
    payload: { status?: string; payment_status?: string }
  ) =>
    apiClient
      .patch<Order>(`/admin/orders/${orderId}/update-status/`, payload)
      .then((r) => r.data),
  getAdminCustomers: (search?: string) =>
    apiClient
      .get<PaginatedResponse<AdminCustomer>>("/auth/admin/customers/", {
        params: search ? { search } : undefined,
      })
      .then((r) => r.data),
  getCustomerOrders: (customerId: number) =>
    apiClient.get<Order[]>(`/auth/admin/customers/${customerId}/orders/`).then((r) => r.data),
};
