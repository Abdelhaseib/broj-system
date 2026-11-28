from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import (
    AdminOrderViewSet,
    CartItemAddView,
    CartItemUpdateDeleteView,
    CartView,
    CheckoutView,
    CustomerOrderViewSet,
    FawryVerifyReturnView,
    FawryWebhookView,
    OrderTrackingView,
)

router = DefaultRouter()
router.register("orders/my", CustomerOrderViewSet, basename="my-orders")
router.register("admin/orders", AdminOrderViewSet, basename="admin-orders")

urlpatterns = [
    path("cart/", CartView.as_view(), name="cart-detail"),
    path("cart/add/", CartItemAddView.as_view(), name="cart-add"),
    path("cart/items/<int:item_id>/", CartItemUpdateDeleteView.as_view(), name="cart-item"),
    path("checkout/", CheckoutView.as_view(), name="checkout"),
    path("orders/track/", OrderTrackingView.as_view(), name="order-track"),
    path("payments/fawry/webhook/", FawryWebhookView.as_view(), name="fawry-webhook"),
    path("payments/fawry/verify/", FawryVerifyReturnView.as_view(), name="fawry-verify"),
    path("", include(router.urls)),
]
