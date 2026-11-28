"""Views for categories, products, plant care, and reviews."""

from django.db.models import Avg, Case, Count, DecimalField, F, Q, Value, When
from django.db.models.functions import Coalesce
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response

from config.permissions import IsAdminOrReadOnly, IsAdminOrStaffUser
from .filters import ProductFilter
from .models import Category, Product, ProductImage, Review
from .serializers import (
    CategorySerializer,
    ProductDetailSerializer,
    ProductListSerializer,
    ProductWriteSerializer,
    ReviewSerializer,
)


class CategoryViewSet(viewsets.ModelViewSet):
    """Public read & Admin CRUD for product categories."""

    serializer_class = CategorySerializer
    permission_classes = [IsAdminOrReadOnly]
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    pagination_class = None
    lookup_field = "id"

    def get_queryset(self):
        qs = Category.objects.annotate(
            products_count=Count("products", filter=Q(products__is_active=True), distinct=True)
        )
        user = self.request.user
        if self.request.query_params.get("all") == "true" and (
            user.is_authenticated and (user.is_staff or user.role in ("admin", "staff"))
        ):
            return qs.order_by("display_order", "name")
        return qs.filter(is_active=True).order_by("display_order", "name")


class ProductViewSet(viewsets.ModelViewSet):
    """Public catalog & Admin CRUD for products, images, and plant care."""

    permission_classes = [IsAdminOrReadOnly]
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    filterset_class = ProductFilter
    search_fields = ["name", "description", "sku", "category__name"]
    ordering_fields = ["created_at", "regular_price", "effective_sort_price", "stock_quantity"]
    ordering = ["-created_at"]

    def get_queryset(self):
        qs = (
            Product.objects.select_related("category", "care_info")
            .prefetch_related("images", "reviews")
            .annotate(
                effective_sort_price=Case(
                    When(discount_price__isnull=False, then=F("discount_price")),
                    default=F("regular_price"),
                    output_field=DecimalField(max_digits=10, decimal_places=2),
                ),
                average_rating=Coalesce(
                    Avg("reviews__rating", filter=Q(reviews__is_approved=True)),
                    Value(5.0),
                ),
                reviews_count=Count("reviews", filter=Q(reviews__is_approved=True), distinct=True),
            )
        )
        user = self.request.user
        is_admin = user.is_authenticated and (
            user.is_staff or user.is_superuser or getattr(user, "role", None) in ("admin", "staff")
        )
        if not (is_admin and self.request.query_params.get("include_inactive") == "true"):
            if self.action in ("list", "retrieve") and not is_admin:
                qs = qs.filter(is_active=True, category__is_active=True)
        return qs

    def get_serializer_class(self):
        if self.action in ("create", "update", "partial_update"):
            return ProductWriteSerializer
        if self.action == "retrieve":
            return ProductDetailSerializer
        return ProductListSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        product = serializer.save()
        detail = ProductDetailSerializer(product, context={"request": request})
        return Response(detail.data, status=status.HTTP_201_CREATED)

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop("partial", False)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        product = serializer.save()
        detail = ProductDetailSerializer(product, context={"request": request})
        return Response(detail.data)

    @action(detail=False, methods=["get"], url_path=r"by-slug/(?P<slug>[^/]+)")
    def by_slug(self, request, slug=None):
        product = self.get_queryset().filter(slug=slug).first()
        if not product:
            return Response({"message": "المنتج غير موجود."}, status=status.HTTP_404_NOT_FOUND)
        return Response(ProductDetailSerializer(product, context={"request": request}).data)

    @action(
        detail=True,
        methods=["delete"],
        url_path=r"images/(?P<image_id>[0-9]+)",
        permission_classes=[IsAdminOrStaffUser],
    )
    def delete_image(self, request, pk=None, image_id=None):
        product = self.get_object()
        image = ProductImage.objects.filter(product=product, id=image_id).first()
        if not image:
            return Response({"message": "الصورة غير موجودة."}, status=status.HTTP_404_NOT_FOUND)
        image.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(
        detail=True,
        methods=["post"],
        url_path=r"images/(?P<image_id>[0-9]+)/set-primary",
        permission_classes=[IsAdminOrStaffUser],
    )
    def set_primary_image(self, request, pk=None, image_id=None):
        product = self.get_object()
        image = ProductImage.objects.filter(product=product, id=image_id).first()
        if not image:
            return Response({"message": "الصورة غير موجودة."}, status=status.HTTP_404_NOT_FOUND)
        product.images.update(is_primary=False)
        image.is_primary = True
        image.save(update_fields=["is_primary"])
        return Response({"message": "تم تعيين الصورة الرئيسية بنجاح."})


class ReviewViewSet(viewsets.ModelViewSet):
    """Customer product reviews and homepage testimonials."""

    serializer_class = ReviewSerializer

    def get_permissions(self):
        if self.action in ("list", "retrieve"):
            return [permissions.AllowAny()]
        if self.action == "create":
            return [permissions.AllowAny()]
        return [IsAdminOrStaffUser()]

    def get_queryset(self):
        qs = Review.objects.select_related("product", "user")
        if self.request.query_params.get("testimonials") == "true":
            return qs.filter(is_testimonial=True, is_approved=True)
        product_id = self.request.query_params.get("product")
        if product_id:
            return qs.filter(product_id=product_id, is_approved=True)
        user = self.request.user
        if user.is_authenticated and (user.is_staff or getattr(user, "role", None) in ("admin", "staff")):
            return qs
        return qs.filter(is_approved=True)

    def perform_create(self, serializer):
        user = self.request.user if self.request.user.is_authenticated else None
        serializer.save(user=user, is_approved=True)
