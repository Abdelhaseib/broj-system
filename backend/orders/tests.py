import hashlib
from decimal import Decimal
from django.test import override_settings
from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import User
from catalog.models import Category, Product
from core.models import WebsiteSettings
from orders.models import Order, Payment


class OrdersAndPaymentTests(APITestCase):
    def setUp(self):
        WebsiteSettings.get_solo()
        self.customer1 = User.objects.create_user(
            email="c1@murooj.test", password="Pass12345!", phone="01000000001"
        )
        self.customer2 = User.objects.create_user(
            email="c2@murooj.test", password="Pass12345!", phone="01000000002"
        )
        self.category = Category.objects.create(name="نباتات خارجية", slug="outdoor")
        self.product = Product.objects.create(
            category=self.category,
            name="نبات الياسمين",
            description="نبات عطري",
            regular_price=Decimal("300.00"),
            stock_quantity=10,
            product_type="flowering",
            is_active=True,
        )

    def test_cart_and_cod_checkout_decrements_stock(self):
        self.client.force_authenticate(user=self.customer1)
        add_res = self.client.post(
            "/api/cart/add/",
            {"product_id": self.product.id, "quantity": 2},
            format="json",
        )
        self.assertEqual(add_res.status_code, status.HTTP_200_OK)

        checkout_res = self.client.post(
            "/api/checkout/",
            {
                "full_name": "أحمد علي",
                "phone": "01000000001",
                "email": "c1@murooj.test",
                "governorate": "القاهرة",
                "city": "المعادي",
                "full_address": "شارع 9",
                "payment_method": "cod",
            },
            format="json",
        )
        self.assertEqual(checkout_res.status_code, status.HTTP_201_CREATED)
        self.assertFalse(checkout_res.data["payment_required"])
        self.product.refresh_from_db()
        self.assertEqual(self.product.stock_quantity, 8)

    def test_customer_cannot_view_another_customers_order(self):
        order = Order.objects.create(
            user=self.customer1,
            full_name="عميل 1",
            phone="01000000001",
            email="c1@murooj.test",
            governorate="القاهرة",
            city="مدينة نصر",
            full_address="عنوان",
            subtotal=Decimal("300.00"),
            shipping_fee=Decimal("60.00"),
            total_amount=Decimal("360.00"),
        )
        self.client.force_authenticate(user=self.customer2)
        res = self.client.get(f"/api/orders/my/{order.id}/")
        self.assertEqual(res.status_code, status.HTTP_404_NOT_FOUND)

    @override_settings(FAWRY_MERCHANT_CODE="", FAWRY_SECURITY_KEY="")
    def test_fawry_checkout_without_credentials_does_not_fake_success(self):
        self.client.force_authenticate(user=self.customer1)
        self.client.post(
            "/api/cart/add/", {"product_id": self.product.id, "quantity": 1}, format="json"
        )
        res = self.client.post(
            "/api/checkout/",
            {
                "full_name": "أحمد علي",
                "phone": "01000000001",
                "email": "c1@murooj.test",
                "governorate": "القاهرة",
                "city": "المعادي",
                "full_address": "شارع 9",
                "payment_method": "fawry",
            },
            format="json",
        )
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertIn("payment_error", res.data)
        self.assertEqual(res.data["order"]["payment_status"], "pending")

    @override_settings(FAWRY_SECURITY_KEY="test-secret-key")
    def test_fawry_webhook_verifies_signature_server_side(self):
        order = Order.objects.create(
            user=self.customer1,
            full_name="عميل 1",
            phone="01000000001",
            email="c1@murooj.test",
            governorate="القاهرة",
            city="المعادي",
            full_address="شارع 9",
            subtotal=Decimal("300.00"),
            shipping_fee=Decimal("60.00"),
            total_amount=Decimal("360.00"),
            payment_method="fawry",
        )
        payment = Payment.objects.create(
            order=order,
            method="fawry",
            amount=Decimal("360.00"),
            merchant_ref_number=order.order_number,
        )

        # Invalid signature rejected
        bad_res = self.client.post(
            "/api/payments/fawry/webhook/",
            {
                "fawryRefNumber": "999888",
                "merchantRefNumber": order.order_number,
                "paymentAmount": "360.00",
                "orderAmount": "360.00",
                "orderStatus": "PAID",
                "paymentMethod": "CARD",
                "paymentRefrenceNumber": "12345",
                "messageSignature": "invalid-signature",
            },
            format="json",
        )
        self.assertEqual(bad_res.status_code, status.HTTP_403_FORBIDDEN)

        # Valid SHA-256 signature accepted
        raw = f"999888{order.order_number}360.00360.00PAIDCARD12345test-secret-key"
        valid_sig = hashlib.sha256(raw.encode("utf-8")).hexdigest()
        ok_res = self.client.post(
            "/api/payments/fawry/webhook/",
            {
                "fawryRefNumber": "999888",
                "merchantRefNumber": order.order_number,
                "paymentAmount": "360.00",
                "orderAmount": "360.00",
                "orderStatus": "PAID",
                "paymentMethod": "CARD",
                "paymentRefrenceNumber": "12345",
                "messageSignature": valid_sig,
            },
            format="json",
        )
        self.assertEqual(ok_res.status_code, status.HTTP_200_OK)
        order.refresh_from_db()
        payment.refresh_from_db()
        self.assertEqual(order.payment_status, Order.PaymentStatus.PAID)
        self.assertEqual(payment.status, Payment.Status.PAID)
