from decimal import Decimal
from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import User
from catalog.models import Category, Product


class CatalogAPITests(APITestCase):
    def setUp(self):
        self.admin = User.objects.create_superuser(
            email="admin@murooj.test", password="AdminPass123!"
        )
        self.customer = User.objects.create_user(
            email="cust@murooj.test", password="CustPass123!"
        )
        self.category = Category.objects.create(
            name="نباتات داخلية", slug="indoor-plants"
        )

    def test_admin_create_product_appears_in_public_store(self):
        self.client.force_authenticate(user=self.admin)
        res = self.client.post(
            "/api/products/",
            {
                "category": self.category.id,
                "name": "نبات البوتس",
                "description": "نبات متسلق داخلي سهل العناية",
                "regular_price": "250.00",
                "discount_price": "200.00",
                "stock_quantity": 15,
                "product_type": "indoor",
                "is_indoor": True,
                "is_outdoor": False,
                "is_featured": True,
                "is_active": True,
            },
            format="json",
        )
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)

        # Verify public storefront receives newly created product
        self.client.force_authenticate(user=None)
        public_res = self.client.get("/api/products/")
        self.assertEqual(public_res.status_code, status.HTTP_200_OK)
        names = [p["name"] for p in public_res.data["results"]]
        self.assertIn("نبات البوتس", names)

    def test_customer_cannot_create_product(self):
        self.client.force_authenticate(user=self.customer)
        res = self.client.post(
            "/api/products/",
            {
                "category": self.category.id,
                "name": "نبات غير مصرح",
                "description": "وصف",
                "regular_price": "100.00",
                "stock_quantity": 5,
            },
            format="json",
        )
        self.assertEqual(res.status_code, status.HTTP_403_FORBIDDEN)

    def test_discount_price_must_be_less_than_regular_price(self):
        self.client.force_authenticate(user=self.admin)
        res = self.client.post(
            "/api/products/",
            {
                "category": self.category.id,
                "name": "منتج بسعر خطأ",
                "description": "وصف",
                "regular_price": "100.00",
                "discount_price": "150.00",
                "stock_quantity": 5,
            },
            format="json",
        )
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)
