from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import ProjectGalleryViewSet, ServiceInquiryViewSet, ServiceViewSet

router = DefaultRouter()
router.register("services", ServiceViewSet, basename="service")
router.register("service-inquiries", ServiceInquiryViewSet, basename="service-inquiry")
router.register("projects-gallery", ProjectGalleryViewSet, basename="projects-gallery")

urlpatterns = [
    path("", include(router.urls)),
]
