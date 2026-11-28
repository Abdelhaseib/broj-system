from django.contrib import admin
from .models import Category, PlantCareInformation, Product, ProductImage, Review


class ProductImageInline(admin.TabularInline):
    model = ProductImage
    extra = 1


class PlantCareInline(admin.StackedInline):
    model = PlantCareInformation


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ("name", "category", "regular_price", "discount_price", "stock_quantity", "is_featured", "is_active")
    list_filter = ("category", "product_type", "is_featured", "is_active")
    search_fields = ("name", "sku")
    inlines = [PlantCareInline, ProductImageInline]


admin.site.register(Category)
admin.site.register(Review)
