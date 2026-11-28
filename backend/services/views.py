from rest_framework import permissions, status, viewsets
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response

from config.permissions import IsAdminOrReadOnly, IsAdminOrStaffUser
from .models import ProjectGallery, Service, ServiceInquiry
from .serializers import (
    ProjectGallerySerializer,
    ServiceInquirySerializer,
    ServiceSerializer,
)


class ServiceViewSet(viewsets.ModelViewSet):
    """Public read & Admin CRUD for landscaping services."""

    serializer_class = ServiceSerializer
    permission_classes = [IsAdminOrReadOnly]
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    pagination_class = None

    def get_queryset(self):
        qs = Service.objects.all()
        user = self.request.user
        is_admin = user.is_authenticated and (
            user.is_staff or user.is_superuser or getattr(user, "role", None) in ("admin", "staff")
        )
        if is_admin and self.request.query_params.get("all") == "true":
            return qs.order_by("display_order", "-created_at")
        return qs.filter(is_active=True).order_by("display_order", "-created_at")


class ServiceInquiryViewSet(viewsets.ModelViewSet):
    """Public submission of landscaping service inquiries; Admin management."""

    serializer_class = ServiceInquirySerializer
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get_permissions(self):
        if self.action == "create":
            return [permissions.AllowAny()]
        return [IsAdminOrStaffUser()]

    def get_queryset(self):
        qs = ServiceInquiry.objects.select_related("service").order_by("-created_at")
        status_filter = self.request.query_params.get("status")
        if status_filter:
            qs = qs.filter(status=status_filter)
        return qs

    def create(self, request, *args, **kwargs):
        data = request.data.copy()
        data.pop("status", None)
        data.pop("admin_notes", None)
        serializer = self.get_serializer(data=data)
        serializer.is_valid(raise_exception=True)
        serializer.save(status=ServiceInquiry.Status.NEW)
        return Response(
            {
                "message": "تم استلام طلب الخدمة بنجاح وسيتواصل معك فريقنا قريباً.",
                "inquiry": serializer.data,
            },
            status=status.HTTP_201_CREATED,
        )


class ProjectGalleryViewSet(viewsets.ModelViewSet):
    """Previous landscaping project gallery."""

    serializer_class = ProjectGallerySerializer
    permission_classes = [IsAdminOrReadOnly]
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    pagination_class = None

    def get_queryset(self):
        return ProjectGallery.objects.filter(is_active=True).order_by("display_order", "-created_at")
