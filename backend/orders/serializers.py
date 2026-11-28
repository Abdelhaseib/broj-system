from rest_framework import serializers
from catalog.serializers import ProductListSerializer
from .models import Cart, CartItem, Order, OrderItem, Payment


class CartItemSerializer(serializers.ModelSerializer):
    product_detail = ProductListSerializer(source="product", read_only=True)
    unit_price = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    line_total = serializers.DecimalField(max_digits=12, decimal_places=2, read_only=True)

    class Meta:
        model = CartItem
        fields = ["id", "product", "product_detail", "quantity", "unit_price", "line_total"]


class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    subtotal = serializers.DecimalField(max_digits=12, decimal_places=2, read_only=True)
    total_items = serializers.IntegerField(read_only=True)
    shipping_fee = serializers.SerializerMethodField()
    total_amount = serializers.SerializerMethodField()

    class Meta:
        model = Cart
        fields = [
            "id",
            "items",
            "total_items",
            "subtotal",
            "shipping_fee",
            "total_amount",
        ]

    def _get_settings(self):
        from core.models import WebsiteSettings
        return WebsiteSettings.get_solo()

    def get_shipping_fee(self, obj):
        if obj.total_items == 0:
            return "0.00"
        settings_obj = self._get_settings()
        if obj.subtotal >= settings_obj.free_delivery_threshold:
            return "0.00"
        return f"{settings_obj.delivery_fee:.2f}"

    def get_total_amount(self, obj):
        from decimal import Decimal
        shipping = Decimal(self.get_shipping_fee(obj))
        return f"{(obj.subtotal + shipping):.2f}"


class OrderItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderItem
        fields = [
            "id",
            "product",
            "product_name",
            "product_image",
            "unit_price",
            "quantity",
            "line_total",
        ]


class PaymentSerializer(serializers.ModelSerializer):
    status_display = serializers.CharField(source="get_status_display", read_only=True)
    method_display = serializers.CharField(source="get_method_display", read_only=True)

    class Meta:
        model = Payment
        fields = [
            "id",
            "method",
            "method_display",
            "amount",
            "currency",
            "status",
            "status_display",
            "merchant_ref_number",
            "gateway_reference",
            "payment_url",
            "verified_at",
            "created_at",
        ]


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    payment = PaymentSerializer(read_only=True)
    status_display = serializers.CharField(source="get_status_display", read_only=True)
    payment_method_display = serializers.CharField(
        source="get_payment_method_display", read_only=True
    )
    payment_status_display = serializers.CharField(
        source="get_payment_status_display", read_only=True
    )

    class Meta:
        model = Order
        fields = [
            "id",
            "order_number",
            "full_name",
            "phone",
            "email",
            "governorate",
            "city",
            "full_address",
            "notes",
            "subtotal",
            "shipping_fee",
            "total_amount",
            "currency",
            "status",
            "status_display",
            "payment_method",
            "payment_method_display",
            "payment_status",
            "payment_status_display",
            "items",
            "payment",
            "created_at",
            "updated_at",
        ]


class CheckoutSerializer(serializers.Serializer):
    full_name = serializers.CharField(max_length=150)
    phone = serializers.CharField(max_length=25)
    email = serializers.EmailField()
    governorate = serializers.CharField(max_length=100)
    city = serializers.CharField(max_length=100)
    full_address = serializers.CharField()
    notes = serializers.CharField(required=False, allow_blank=True, default="")
    payment_method = serializers.ChoiceField(choices=Order.PaymentMethod.choices)
    save_address = serializers.BooleanField(required=False, default=False)
