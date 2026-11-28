from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import User


class AuthRBACTests(APITestCase):
    def setUp(self):
        self.customer = User.objects.create_user(
            email="user@example.com",
            password="StrongPass123!",
            full_name="عميل تجريبي",
            phone="+201001112233",
        )
        self.admin = User.objects.create_superuser(
            email="admin@example.com",
            password="AdminPass123!",
            full_name="مدير تجريبي",
        )

    def test_customer_registration_returns_jwt(self):
        res = self.client.post(
            reverse("auth-register"),
            {
                "email": "new@example.com",
                "full_name": "عميل جديد",
                "phone": "+201009998877",
                "password": "NewPassword123!",
                "password_confirm": "NewPassword123!",
            },
            format="json",
        )
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertIn("access", res.data)
        self.assertEqual(res.data["user"]["role"], User.Role.CUSTOMER)

    def test_customer_cannot_login_to_admin_endpoint(self):
        res = self.client.post(
            reverse("auth-admin-login"),
            {"email": "user@example.com", "password": "StrongPass123!"},
            format="json",
        )
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)

    def test_customer_cannot_access_admin_customer_list(self):
        self.client.force_authenticate(user=self.customer)
        res = self.client.get("/api/auth/admin/customers/")
        self.assertEqual(res.status_code, status.HTTP_403_FORBIDDEN)

    def test_admin_can_access_admin_customer_list(self):
        self.client.force_authenticate(user=self.admin)
        res = self.client.get("/api/auth/admin/customers/")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
