"""Catalog filters for search, category, price range, indoor/outdoor, and sorting."""

import django_filters
from django.db.models import Case, DecimalField, F, When

from .models import Product


class ProductFilter(django_filters.FilterSet):
    category = django_filters.CharFilter(field_name="category__slug", lookup_expr="iexact")
    category_id = django_filters.NumberFilter(field_name="category_id")
    min_price = django_filters.NumberFilter(method="filter_min_price")
    max_price = django_filters.NumberFilter(method="filter_max_price")
    product_type = django_filters.CharFilter(field_name="product_type")
    placement = django_filters.CharFilter(method="filter_placement")
    is_featured = django_filters.BooleanFilter(field_name="is_featured")
    in_stock = django_filters.BooleanFilter(method="filter_in_stock")
    on_sale = django_filters.BooleanFilter(method="filter_on_sale")

    class Meta:
        model = Product
        fields = [
            "category",
            "category_id",
            "product_type",
            "is_featured",
            "is_indoor",
            "is_outdoor",
        ]

    def _annotate_effective_price(self, queryset):
        return queryset.annotate(
            calc_price=Case(
                When(discount_price__isnull=False, then=F("discount_price")),
                default=F("regular_price"),
                output_field=DecimalField(max_digits=10, decimal_places=2),
            )
        )

    def filter_min_price(self, queryset, name, value):
        return self._annotate_effective_price(queryset).filter(calc_price__gte=value)

    def filter_max_price(self, queryset, name, value):
        return self._annotate_effective_price(queryset).filter(calc_price__lte=value)

    def filter_placement(self, queryset, name, value):
        if value == "indoor":
            return queryset.filter(is_indoor=True)
        if value == "outdoor":
            return queryset.filter(is_outdoor=True)
        return queryset

    def filter_in_stock(self, queryset, name, value):
        if value:
            return queryset.filter(stock_quantity__gt=0)
        return queryset.filter(stock_quantity=0)

    def filter_on_sale(self, queryset, name, value):
        if value:
            return queryset.filter(discount_price__isnull=False)
        return queryset
