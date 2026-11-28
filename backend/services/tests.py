from rest_framework import status
from rest_framework.test import APITestCase

from services.models import Service, ServiceInquiry


class ServicesAPITests(APITestCase):
    def setUp(self):
        self.service = Service.objects.create(
            name="تصميم وتنسيق الحدائق",
            description="خدمة تصميم وتنفيذ الحدائق",
            features=["تصميم ثلاثي الأبعاد", "شبكة ري"],
            is_active=True,
        )

    def test_public_can_submit_service_inquiry(self):
        res = self.client.post(
            "/api/service-inquiries/",
            {
                "service": self.service.id,
                "service_type": self.service.name,
                "customer_name": "محمود حسن",
                "phone": "01012345678",
                "email": "mahmoud@example.com",
                "location": "القاهرة الجديدة",
                "project_description": "تصميم حديقة فيلا بمساحة 200 متر.",
            },
            format="json",
        )
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(ServiceInquiry.objects.count(), 1)
