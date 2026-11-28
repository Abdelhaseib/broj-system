"""Serializers for categories, products, images, plant care, and reviews."""

import json
from rest_framework import serializers

from .models import Category, PlantCareInformation, Product, ProductImage, Review


class CategorySerializer(serializers.ModelSerializer):
    display_image = serializers.SerializerMethodField()
    products_count = serializers.IntegerField(read_only=True, default=0)

    class Meta:
        model = Category
        fields = [
            "id",
            "name",
            "slug",
            "description",
            "image",
            "image_url",
            "display_image",
            "is_active",
            "display_order",
            "products_count",
            "created_at",
        ]
        read_only_fields = ["id", "slug", "created_at", "display_image", "products_count"]

    def get_display_image(self, obj):
        request = self.context.get("request")
        if obj.image:
            url = obj.image.url
            return request.build_absolute_uri(url) if request else url
        return obj.image_url or ""


class ProductImageSerializer(serializers.ModelSerializer):
    url = serializers.SerializerMethodField()

    class Meta:
        model = ProductImage
        fields = ["id", "image", "image_url", "url", "alt_text", "is_primary", "sort_order"]
        read_only_fields = ["id", "url"]

    def get_url(self, obj):
        request = self.context.get("request")
        if obj.image:
            url = obj.image.url
            return request.build_absolute_uri(url) if request else url
        return obj.image_url or ""


class PlantCareInformationSerializer(serializers.ModelSerializer):
    class Meta:
        model = PlantCareInformation
        fields = [
            "plant_type",
            "plant_size",
            "sunlight_requirements",
            "watering_requirements",
            "soil_type",
            "humidity_level",
            "care_instructions",
        ]


class ReviewSerializer(serializers.ModelSerializer):
    class Meta:
        model = Review
        fields = [
            "id",
            "product",
            "author_name",
            "author_city",
            "rating",
            "comment",
            "is_testimonial",
            "is_approved",
            "created_at",
        ]
        read_only_fields = ["id", "is_testimonial", "is_approved", "created_at"]


class ProductListSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source="category.name", read_only=True)
    category_slug = serializers.CharField(source="category.slug", read_only=True)
    primary_image = serializers.SerializerMethodField()
    images = ProductImageSerializer(many=True, read_only=True)
    care_info = PlantCareInformationSerializer(read_only=True)
    effective_price = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    is_in_stock = serializers.BooleanField(read_only=True)
    discount_percentage = serializers.IntegerField(read_only=True)
    average_rating = serializers.FloatField(read_only=True, default=5.0)
    reviews_count = serializers.IntegerField(read_only=True, default=0)

    class Meta:
        model = Product
        fields = [
            "id",
            "name",
            "slug",
            "sku",
            "category",
            "category_name",
            "category_slug",
            "description",
            "regular_price",
            "discount_price",
            "effective_price",
            "discount_percentage",
            "stock_quantity",
            "is_in_stock",
            "product_type",
            "is_indoor",
            "is_outdoor",
            "is_featured",
            "is_active",
            "primary_image",
            "images",
            "care_info",
            "average_rating",
            "reviews_count",
            "created_at",
        ]

    def get_primary_image(self, obj):
        images = list(obj.images.all())
        primary = next((img for img in images if img.is_primary), images[0] if images else None)
        if not primary:
            return ""
        return ProductImageSerializer(primary, context=self.context).data["url"]


class ProductWriteSerializer(serializers.ModelSerializer):
    """Handles creating/updating products with nested plant care info and multiple images."""

    care_info = PlantCareInformationSerializer(required=False)
    image_urls = serializers.ListField(
        child=serializers.URLField(), required=False, write_only=True
    )

    class Meta:
        model = Product
        fields = [
            "id",
            "category",
            "name",
            "slug",
            "sku",
            "description",
            "regular_price",
            "discount_price",
            "stock_quantity",
            "product_type",
            "is_indoor",
            "is_outdoor",
            "is_featured",
            "is_active",
            "care_info",
            "image_urls",
        ]
        read_only_fields = ["id", "slug"]

    def validate(self, attrs):
        regular_price = attrs.get(
            "regular_price",
            getattr(self.instance, "regular_price", None),
        )
        discount_price = attrs.get(
            "discount_price",
            getattr(self.instance, "discount_price", None)
            if "discount_price" not in attrs
            else attrs.get("discount_price"),
        )
        if discount_price is not None and regular_price is not None and discount_price >= regular_price:
            raise serializers.ValidationError(
                {"discount_price": "سعر الخصم يجب أن يكون أقل من السعر الأساسي."}
            )
        return attrs

    def _parse_care_info(self, raw_care):
        if isinstance(raw_care, str):
            try:
                return json.loads(raw_care)
            except json.JSONDecodeError:
                return {}
        return raw_care or {}

    def _save_images(self, product, request, image_urls=None):
        uploaded_files = request.FILES.getlist("uploaded_images") if request else []
        if not uploaded_files and request:
            uploaded_files = request.FILES.getlist("images")

        has_primary = product.images.filter(is_primary=True).exists()

        for idx, file_obj in enumerate(uploaded_files):
            ProductImage.objects.create(
                product=product,
                image=file_obj,
                alt_text=product.name,
                is_primary=(not has_primary and idx == 0),
                sort_order=product.images.count() + idx,
            )
            has_primary = True

        if image_urls:
            for idx, url in enumerate(image_urls):
                if url and not product.images.filter(image_url=url).exists():
                    ProductImage.objects.create(
                        product=product,
                        image_url=url,
                        alt_text=product.name,
                        is_primary=(not has_primary and idx == 0),
                        sort_order=product.images.count() + idx,
                    )
                    has_primary = True

    def create(self, validated_data):
        care_data = validated_data.pop("care_info", None)
        image_urls = validated_data.pop("image_urls", [])
        request = self.context.get("request")
        if care_data is None and request and "care_info" in request.data:
            care_data = self._parse_care_info(request.data.get("care_info"))

        product = Product.objects.create(**validated_data)
        if care_data:
            PlantCareInformation.objects.create(product=product, **care_data)
        else:
            PlantCareInformation.objects.create(product=product)

        self._save_images(product, request, image_urls)
        return product

    def update(self, instance, validated_data):
        care_data = validated_data.pop("care_info", None)
        image_urls = validated_data.pop("image_urls", None)
        request = self.context.get("request")
        if care_data is None and request and "care_info" in request.data:
            care_data = self._parse_care_info(request.data.get("care_info"))

        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()

        if care_data is not None:
            care_obj, _ = PlantCareInformation.objects.get_or_create(product=instance)
            for attr, value in care_data.items():
                setattr(care_obj, attr, value)
            care_obj.save()

        self._save_images(instance, request, image_urls)
        return instance


class ProductDetailSerializer(ProductListSerializer):
    reviews = serializers.SerializerMethodField()
    related_products = serializers.SerializerMethodField()

    class Meta(ProductListSerializer.Meta):
        fields = ProductListSerializer.Meta.fields + ["reviews", "related_products"]

    def get_reviews(self, obj):
        qs = obj.reviews.filter(is_approved=True)[:20]
        return ReviewSerializer(qs, many=True).data

    def get_related_products(self, obj):
        qs = (
            Product.objects.filter(category=obj.category, is_active=True)
            .exclude(pk=obj.pk)
            .prefetch_related("images")[:4]
        )
        return ProductListSerializer(qs, many=True, context=self.context).data
