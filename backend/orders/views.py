"""Views for Cart, Checkout, Order tracking, Admin Order management, and FawryPay payments."""

from decimal import Decimal
from django.db import transaction
from django.utils import timezone
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.models import Address
from catalog.models import Product
from config.permissions import IsAdminOrStaffUser
from core.models import WebsiteSettings
from .models import Cart, CartItem, Order, OrderItem, Payment
from .payments import FawryPayService, PaymentConfigurationError, PaymentGatewayError
from .serializers import CartSerializer, CheckoutSerializer, OrderSerializer


def get_or_create_cart(request):
    """Resolve cart by authenticated user or X-Cart-Session header, merging if needed."""
    session_key = request.headers.get("X-Cart-Session") or request.query_params.get("cart_session")
    if request.user.is_authenticated:
        user_cart, _ = Cart.objects.get_or_create(user=request.user)
        if session_key:
            guest_cart = Cart.objects.filter(session_key=session_key, user__isnull=True).first()
            if guest_cart and guest_cart.id != user_cart.id:
                for g_item in guest_cart.items.select_related("product"):
                    existing = CartItem.objects.filter(cart=user_cart, product=g_item.product).first()
                    if existing:
                        existing.quantity = min(
                            existing.quantity + g_item.quantity,
                            max(g_item.product.stock_quantity, 1),
                        )
                        existing.save()
                    else:
                        CartItem.objects.create(
                            cart=user_cart, product=g_item.product, quantity=g_item.quantity
                        )
                guest_cart.delete()
        return user_cart

    if not session_key:
        if not request.session.session_key:
            request.session.create()
        session_key = request.session.session_key

    cart, _ = Cart.objects.get_or_create(session_key=session_key, user__isnull=True)
    return cart


class CartView(APIView):
    """Retrieve or clear the current shopping cart."""

    permission_classes = [permissions.AllowAny]

    def get(self, request):
        cart = get_or_create_cart(request)
        return Response(CartSerializer(cart, context={"request": request}).data)

    def delete(self, request):
        cart = get_or_create_cart(request)
        cart.items.all().delete()
        return Response(CartSerializer(cart, context={"request": request}).data)


class CartItemAddView(APIView):
    """Add product to cart or increment quantity."""

    permission_classes = [permissions.AllowAny]

    def post(self, request):
        product_id = request.data.get("product_id")
        try:
            quantity = int(request.data.get("quantity", 1))
        except (TypeError, ValueError):
            quantity = 0

        if quantity < 1:
            return Response(
                {"message": "الكمية يجب أن تكون 1 على الأقل."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        product = Product.objects.filter(id=product_id, is_active=True).first()
        if not product:
            return Response(
                {"message": "المنتج غير موجود أو غير متاح حالياً."},
                status=status.HTTP_404_NOT_FOUND,
            )

        if product.stock_quantity < 1:
            return Response(
                {"message": "عذراً، هذا المنتج غير متوفر في المخزون حالياً."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        cart = get_or_create_cart(request)
        item, created = CartItem.objects.get_or_create(
            cart=cart, product=product, defaults={"quantity": min(quantity, product.stock_quantity)}
        )
        if not created:
            new_qty = item.quantity + quantity
            if new_qty > product.stock_quantity:
                return Response(
                    {"message": f"الكمية المتاحة في المخزون هي {product.stock_quantity} فقط."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            item.quantity = new_qty
            item.save()
        elif quantity > product.stock_quantity:
            item.quantity = product.stock_quantity
            item.save()

        return Response(
            CartSerializer(cart, context={"request": request}).data,
            status=status.HTTP_200_OK,
        )


class CartItemUpdateDeleteView(APIView):
    """Update item quantity or remove item from cart."""

    permission_classes = [permissions.AllowAny]

    def patch(self, request, item_id):
        cart = get_or_create_cart(request)
        item = CartItem.objects.select_related("product").filter(cart=cart, id=item_id).first()
        if not item:
            return Response({"message": "العنصر غير موجود في السلة."}, status=status.HTTP_404_NOT_FOUND)

        try:
            quantity = int(request.data.get("quantity", 1))
        except (TypeError, ValueError):
            return Response({"message": "كمية غير صالحة."}, status=status.HTTP_400_BAD_REQUEST)

        if quantity <= 0:
            item.delete()
        else:
            if quantity > item.product.stock_quantity:
                return Response(
                    {"message": f"الكمية المتوفرة هي {item.product.stock_quantity} فقط."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            item.quantity = quantity
            item.save()

        return Response(CartSerializer(cart, context={"request": request}).data)

    def delete(self, request, item_id):
        cart = get_or_create_cart(request)
        item = CartItem.objects.filter(cart=cart, id=item_id).first()
        if not item:
            return Response({"message": "العنصر غير موجود في السلة."}, status=status.HTTP_404_NOT_FOUND)
        item.delete()
        return Response(CartSerializer(cart, context={"request": request}).data)


class CheckoutView(APIView):
    """Create an order from the shopping cart and initiate COD or FawryPay payment."""

    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = CheckoutSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        settings_obj = WebsiteSettings.get_solo()
        payment_method = data["payment_method"]

        if payment_method == Order.PaymentMethod.COD and not settings_obj.enable_cod:
            return Response(
                {"message": "الدفع عند الاستلام غير مفعل حالياً."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if payment_method == Order.PaymentMethod.FAWRY and not settings_obj.enable_fawry:
            return Response(
                {"message": "الدفع الإلكتروني غير مفعل حالياً."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        cart = get_or_create_cart(request)
        cart_items = list(cart.items.select_related("product"))
        if not cart_items:
            return Response(
                {"message": "سلة التسوق فارغة. أضف منتجات أولاً."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        with transaction.atomic():
            product_ids = [ci.product_id for ci in cart_items]
            locked_products = {
                p.id: p
                for p in Product.objects.select_for_update().filter(id__in=product_ids)
            }

            subtotal = Decimal("0.00")
            for ci in cart_items:
                product = locked_products.get(ci.product_id)
                if not product or not product.is_active:
                    return Response(
                        {"message": f"المنتج ({ci.product.name}) لم يعد متاحاً."},
                        status=status.HTTP_400_BAD_REQUEST,
                    )
                if product.stock_quantity < ci.quantity:
                    return Response(
                        {
                            "message": f"الكمية المطلوبة من ({product.name}) غير متوفرة. المتاح: {product.stock_quantity}."
                        },
                        status=status.HTTP_400_BAD_REQUEST,
                    )
                subtotal += product.effective_price * ci.quantity

            shipping_fee = (
                Decimal("0.00")
                if subtotal >= settings_obj.free_delivery_threshold
                else settings_obj.delivery_fee
            )
            total_amount = subtotal + shipping_fee

            order = Order.objects.create(
                user=request.user if request.user.is_authenticated else None,
                full_name=data["full_name"],
                phone=data["phone"],
                email=data["email"],
                governorate=data["governorate"],
                city=data["city"],
                full_address=data["full_address"],
                notes=data.get("notes", ""),
                subtotal=subtotal,
                shipping_fee=shipping_fee,
                total_amount=total_amount,
                currency=settings_obj.currency_code,
                status=Order.Status.NEW,
                payment_method=payment_method,
                payment_status=Order.PaymentStatus.PENDING,
            )

            for ci in cart_items:
                product = locked_products[ci.product_id]
                primary_img = product.images.filter(is_primary=True).first() or product.images.first()
                img_url = primary_img.resolved_url if primary_img else ""
                unit_price = product.effective_price
                OrderItem.objects.create(
                    order=order,
                    product=product,
                    product_name=product.name,
                    product_image=img_url,
                    unit_price=unit_price,
                    quantity=ci.quantity,
                    line_total=unit_price * ci.quantity,
                )
                product.stock_quantity -= ci.quantity
                product.save(update_fields=["stock_quantity", "updated_at"])

            payment = Payment.objects.create(
                order=order,
                method=payment_method,
                amount=total_amount,
                currency=settings_obj.currency_code,
                status=Payment.Status.PENDING,
                merchant_ref_number=order.order_number,
            )

            if request.user.is_authenticated and data.get("save_address"):
                Address.objects.create(
                    user=request.user,
                    full_name=data["full_name"],
                    phone=data["phone"],
                    governorate=data["governorate"],
                    city=data["city"],
                    full_address=data["full_address"],
                    notes=data.get("notes", ""),
                )

            cart.items.all().delete()

        # Online payment via FawryPay — never fake success
        if payment_method == Order.PaymentMethod.FAWRY:
            fawry = FawryPayService()
            try:
                result = fawry.create_checkout_link(order, payment)
                payment.payment_url = result["payment_url"]
                payment.gateway_response = result["raw"]
                payment.status = Payment.Status.INITIATED
                payment.save(update_fields=["payment_url", "gateway_response", "status", "updated_at"])
                return Response(
                    {
                        "order": OrderSerializer(order, context={"request": request}).data,
                        "payment_required": True,
                        "payment_url": result["payment_url"],
                        "message": "تم إنشاء الطلب. جاري تحويلك لبوابة الدفع فوري لإتمام السداد.",
                    },
                    status=status.HTTP_201_CREATED,
                )
            except (PaymentConfigurationError, PaymentGatewayError) as exc:
                payment.status = Payment.Status.FAILED
                payment.gateway_response = {"error": str(exc)}
                payment.save(update_fields=["status", "gateway_response", "updated_at"])
                return Response(
                    {
                        "order": OrderSerializer(order, context={"request": request}).data,
                        "payment_required": True,
                        "payment_error": str(exc),
                        "message": str(exc),
                    },
                    status=status.HTTP_201_CREATED,
                )

        return Response(
            {
                "order": OrderSerializer(order, context={"request": request}).data,
                "payment_required": False,
                "message": "تم استلام طلبك بنجاح! سيتم الدفع عند الاستلام.",
            },
            status=status.HTTP_201_CREATED,
        )


class CustomerOrderViewSet(viewsets.ReadOnlyModelViewSet):
    """Authenticated customer's own orders only."""

    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return (
            Order.objects.filter(user=self.request.user)
            .prefetch_related("items", "payment")
            .order_by("-created_at")
        )


class OrderTrackingView(APIView):
    """Public order tracking requiring both order_number and matching phone number."""

    permission_classes = [permissions.AllowAny]

    def get(self, request):
        order_number = (request.query_params.get("order_number") or "").strip().upper()
        phone = (request.query_params.get("phone") or "").strip()

        if not order_number or not phone:
            return Response(
                {"message": "يرجى إدخال رقم الطلب ورقم الهاتف لتتبع حالة الطلب."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        order = (
            Order.objects.prefetch_related("items", "payment")
            .filter(order_number__iexact=order_number, phone__iexact=phone)
            .first()
        )
        if not order:
            return Response(
                {"message": "لم يتم العثور على طلب مطابق لرقم الطلب ورقم الهاتف."},
                status=status.HTTP_404_NOT_FOUND,
            )
        return Response(OrderSerializer(order, context={"request": request}).data)


class FawryWebhookView(APIView):
    """Server-side verified FawryPay V2 payment notification callback."""

    permission_classes = [permissions.AllowAny]

    def post(self, request):
        payload = request.data
        fawry = FawryPayService()
        if not fawry.verify_webhook_signature(payload):
            return Response(
                {"message": "توقيع التحقق غير صالح."},
                status=status.HTTP_403_FORBIDDEN,
            )

        merchant_ref = payload.get("merchantRefNumber")
        payment = Payment.objects.select_related("order").filter(
            merchant_ref_number=merchant_ref
        ).first()
        if not payment:
            return Response({"message": "الطلب غير موجود."}, status=status.HTTP_404_NOT_FOUND)

        gateway_status = str(payload.get("orderStatus", "")).upper()
        payment.gateway_reference = str(payload.get("fawryRefNumber", ""))
        payment.gateway_response = payload

        if gateway_status == "PAID":
            payment.status = Payment.Status.PAID
            payment.verified_at = timezone.now()
            payment.order.payment_status = Order.PaymentStatus.PAID
            if payment.order.status == Order.Status.NEW:
                payment.order.status = Order.Status.CONFIRMED
        elif gateway_status in ("EXPIRED", "CANCELLED"):
            payment.status = Payment.Status.EXPIRED
            payment.order.payment_status = Order.PaymentStatus.FAILED
        elif gateway_status == "REFUNDED":
            payment.status = Payment.Status.REFUNDED
            payment.order.payment_status = Order.PaymentStatus.REFUNDED
        else:
            payment.status = Payment.Status.FAILED
            payment.order.payment_status = Order.PaymentStatus.FAILED

        payment.save()
        payment.order.save(update_fields=["payment_status", "status", "updated_at"])
        return Response({"message": "تم استلام وتوثيق حالة الدفع."})


class FawryVerifyReturnView(APIView):
    """Server-side verification when customer returns from FawryPay checkout page."""

    permission_classes = [permissions.AllowAny]

    def post(self, request):
        order_number = (request.data.get("order_number") or "").strip()
        if not order_number:
            return Response({"message": "رقم الطلب مطلوب."}, status=status.HTTP_400_BAD_REQUEST)

        payment = Payment.objects.select_related("order").filter(
            order__order_number=order_number
        ).first()
        if not payment:
            return Response({"message": "سجل الدفع غير موجود."}, status=status.HTTP_404_NOT_FOUND)

        fawry = FawryPayService()
        try:
            status_data = fawry.fetch_payment_status(payment.merchant_ref_number)
        except (PaymentConfigurationError, PaymentGatewayError) as exc:
            return Response({"message": str(exc)}, status=status.HTTP_400_BAD_REQUEST)

        gateway_status = str(status_data.get("orderStatus", "")).upper()
        payment.gateway_response = status_data
        payment.gateway_reference = str(status_data.get("fawryRefNumber", payment.gateway_reference))

        if gateway_status == "PAID":
            payment.status = Payment.Status.PAID
            payment.verified_at = timezone.now()
            payment.order.payment_status = Order.PaymentStatus.PAID
            if payment.order.status == Order.Status.NEW:
                payment.order.status = Order.Status.CONFIRMED
        elif gateway_status in ("EXPIRED", "CANCELLED", "FAILED"):
            payment.status = Payment.Status.FAILED
            payment.order.payment_status = Order.PaymentStatus.FAILED

        payment.save()
        payment.order.save(update_fields=["payment_status", "status", "updated_at"])
        return Response(OrderSerializer(payment.order, context={"request": request}).data)


class AdminOrderViewSet(viewsets.ModelViewSet):
    """Admin order management: filter by date/status, update order & payment status."""

    serializer_class = OrderSerializer
    permission_classes = [IsAdminOrStaffUser]
    http_method_names = ["get", "patch", "head", "options"]
    search_fields = ["order_number", "full_name", "phone", "email"]

    def get_queryset(self):
        qs = Order.objects.prefetch_related("items", "payment").order_by("-created_at")
        status_param = self.request.query_params.get("status")
        payment_status = self.request.query_params.get("payment_status")
        date_from = self.request.query_params.get("date_from")
        date_to = self.request.query_params.get("date_to")

        if status_param:
            qs = qs.filter(status=status_param)
        if payment_status:
            qs = qs.filter(payment_status=payment_status)
        if date_from:
            qs = qs.filter(created_at__date__gte=date_from)
        if date_to:
            qs = qs.filter(created_at__date__lte=date_to)
        return qs

    @action(detail=True, methods=["patch"], url_path="update-status")
    def update_status(self, request, pk=None):
        order = self.get_object()
        new_status = request.data.get("status")
        new_payment_status = request.data.get("payment_status")

        if new_status:
            if new_status not in dict(Order.Status.choices):
                return Response(
                    {"message": "حالة الطلب غير صالحة."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            order.status = new_status

        if new_payment_status:
            if new_payment_status not in dict(Order.PaymentStatus.choices):
                return Response(
                    {"message": "حالة الدفع غير صالحة."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            order.payment_status = new_payment_status
            if hasattr(order, "payment"):
                if new_payment_status == Order.PaymentStatus.PAID:
                    order.payment.status = Payment.Status.PAID
                    order.payment.verified_at = timezone.now()
                elif new_payment_status == Order.PaymentStatus.FAILED:
                    order.payment.status = Payment.Status.FAILED
                elif new_payment_status == Order.PaymentStatus.REFUNDED:
                    order.payment.status = Payment.Status.REFUNDED
                order.payment.save()

        order.save()
        return Response(OrderSerializer(order, context={"request": request}).data)
