import json
from rest_framework import serializers
from .models import ProjectGallery, Service, ServiceInquiry


class ServiceSerializer(serializers.ModelSerializer):
    display_image = serializers.SerializerMethodField()

    class Meta:
        model = Service
        fields = [
            "id",
            "name",
            "slug",
            "short_description",
            "description",
            "features",
            "image",
            "image_url",
            "display_image",
            "is_active",
            "display_order",
            "created_at",
        ]
        read_only_fields = ["id", "slug", "display_image", "created_at"]

    def get_display_image(self, obj):
        request = self.context.get("request")
        if obj.image:
            url = obj.image.url
            return request.build_absolute_uri(url) if request else url
        return obj.image_url or ""

    def validate_features(self, value):
        if isinstance(value, str):
            try:
                parsed = json.loads(value)
                if isinstance(parsed, list):
                    return parsed
            except json.JSONDecodeError:
                return [line.strip() for line in value.splitlines() if line.strip()]
        if isinstance(value, list):
            return [str(v).strip() for v in value if str(v).strip()]
        return []


class ServiceInquirySerializer(serializers.ModelSerializer):
    status_display = serializers.CharField(source="get_status_display", read_only=True)
    image_url = serializers.SerializerMethodField()

    class Meta:
        model = ServiceInquiry
        fields = [
            "id",
            "service",
            "service_type",
            "customer_name",
            "phone",
            "email",
            "location",
            "project_description",
            "image",
            "image_url",
            "status",
            "status_display",
            "admin_notes",
            "created_at",
        ]
        read_only_fields = ["id", "status_display", "image_url", "created_at"]

    def get_image_url(self, obj):
        if obj.image:
            request = self.context.get("request")
            url = obj.image.url
            return request.build_absolute_uri(url) if request else url
        return ""


class ProjectGallerySerializer(serializers.ModelSerializer):
    display_image = serializers.SerializerMethodField()

    class Meta:
        model = ProjectGallery
        fields = [
            "id",
            "title",
            "location",
            "category_label",
            "description",
            "image",
            "image_url",
            "display_image",
            "display_order",
            "is_active",
        ]

    def get_display_image(self, obj):
        request = self.context.get("request")
        if obj.image:
            url = obj.image.url
            return request.build_absolute_uri(url) if request else url
        return obj.image_url or ""
