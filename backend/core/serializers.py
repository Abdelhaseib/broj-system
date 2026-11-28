from rest_framework import serializers
from .models import ContactMessage, HomepageBanner, NewsletterSubscriber, WebsiteSettings


class WebsiteSettingsSerializer(serializers.ModelSerializer):
    display_logo = serializers.SerializerMethodField()
    display_hero_image = serializers.SerializerMethodField()

    class Meta:
        model = WebsiteSettings
        fields = [
            "id",
            "company_name",
            "tagline",
            "logo",
            "logo_url",
            "display_logo",
            "hero_headline",
            "hero_description",
            "hero_image",
            "hero_image_url",
            "display_hero_image",
            "about_intro",
            "about_vision",
            "about_mission",
            "about_values",
            "about_experience_years",
            "phone",
            "whatsapp_number",
            "email",
            "address",
            "working_hours",
            "google_maps_embed_url",
            "facebook_url",
            "instagram_url",
            "twitter_url",
            "youtube_url",
            "currency_code",
            "currency_symbol",
            "delivery_fee",
            "free_delivery_threshold",
            "enable_cod",
            "enable_fawry",
            "updated_at",
        ]
        read_only_fields = ["id", "display_logo", "display_hero_image", "updated_at"]

    def _resolve(self, file_field, fallback_url):
        request = self.context.get("request")
        if file_field:
            url = file_field.url
            return request.build_absolute_uri(url) if request else url
        return fallback_url or ""

    def get_display_logo(self, obj):
        return self._resolve(obj.logo, obj.logo_url)

    def get_display_hero_image(self, obj):
        return self._resolve(obj.hero_image, obj.hero_image_url)


class HomepageBannerSerializer(serializers.ModelSerializer):
    display_image = serializers.SerializerMethodField()

    class Meta:
        model = HomepageBanner
        fields = [
            "id",
            "title",
            "subtitle",
            "badge_text",
            "cta_text",
            "cta_link",
            "image",
            "image_url",
            "display_image",
            "is_active",
            "display_order",
        ]

    def get_display_image(self, obj):
        request = self.context.get("request")
        if obj.image:
            url = obj.image.url
            return request.build_absolute_uri(url) if request else url
        return obj.image_url or ""


class NewsletterSubscriberSerializer(serializers.ModelSerializer):
    class Meta:
        model = NewsletterSubscriber
        fields = ["id", "email", "created_at"]
        read_only_fields = ["id", "created_at"]


class ContactMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactMessage
        fields = ["id", "name", "phone", "email", "subject", "message", "is_read", "created_at"]
        read_only_fields = ["id", "is_read", "created_at"]
