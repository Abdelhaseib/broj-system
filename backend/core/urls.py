from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import (
    AdminDashboardOverviewView,
    ContactMessageViewSet,
    HomepageBannerViewSet,
    NewsletterSubscribeView,
    WebsiteSettingsView,
)

router = DefaultRouter()
router.register("banners", HomepageBannerViewSet, basename="banner")
router.register("contact-messages", ContactMessageViewSet, basename="contact-message")

urlpatterns = [
    path("settings/", WebsiteSettingsView.as_view(), name="website-settings"),
    path("newsletter/subscribe/", NewsletterSubscribeView.as_view(), name="newsletter-subscribe"),
    path("admin/dashboard/", AdminDashboardOverviewView.as_view(), name="admin-dashboard"),
    path("", include(router.urls)),
]
