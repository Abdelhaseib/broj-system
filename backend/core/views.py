"""Views for website settings, banners, newsletter, contact form, and admin dashboard analytics."""

from datetime import timedelta
from decimal import Decimal
from django.db.models import Count, DecimalField, Sum, Value
from django.db.models.functions import Coalesce, TruncDate
from django.utils import timezone
from rest_framework import permissions, status, viewsets
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.models import User
from catalog.models import Product
from catalog.serializers import ProductListSerializer
from config.permissions import IsAdminOrReadOnly, IsAdminOrStaffUser
from orders.models import Order
from orders.serializers import OrderSerializer
from services.models import ServiceInquiry
from .models import ContactMessage, HomepageBanner, NewsletterSubscriber, WebsiteSettings
from .serializers import (
    ContactMessageSerializer,
    HomepageBannerSerializer,
    NewsletterSubscriberSerializer,
    WebsiteSettingsSerializer,
)


class WebsiteSettingsView(APIView):
    """Retrieve public website settings or update them as Admin."""

    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get_permissions(self):
        if self.request.method in permissions.SAFE_METHODS:
            return [permissions.AllowAny()]
        return [IsAdminOrStaffUser()]

    def get(self, request):
        settings_obj = WebsiteSettings.get_solo()
        return Response(WebsiteSettingsSerializer(settings_obj, context={"request": request}).data)

    def patch(self, request):
        settings_obj = WebsiteSettings.get_solo()
        serializer = WebsiteSettingsSerializer(
            settings_obj, data=request.data, partial=True, context={"request": request}
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

    def put(self, request):
        return self.patch(request)


class HomepageBannerViewSet(viewsets.ModelViewSet):
    """Promotional homepage banners."""

    serializer_class = HomepageBannerSerializer
    permission_classes = [IsAdminOrReadOnly]
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    pagination_class = None

    def get_queryset(self):
        qs = HomepageBanner.objects.all()
        user = self.request.user
        is_admin = user.is_authenticated and (
            user.is_staff or user.is_superuser or getattr(user, "role", None) in ("admin", "staff")
        )
        if is_admin and self.request.query_params.get("all") == "true":
            return qs.order_by("display_order", "-created_at")
        return qs.filter(is_active=True).order_by("display_order", "-created_at")


class NewsletterSubscribeView(APIView):
    """Subscribe email to the store newsletter."""

    permission_classes = [permissions.AllowAny]

    def post(self, request):
        email = (request.data.get("email") or "").strip().lower()
        if not email:
            return Response(
                {"message": "يرجى إدخال البريد الإلكتروني."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        existing = NewsletterSubscriber.objects.filter(email__iexact=email).first()
        if existing:
            return Response(
                {"message": "أنت مشترك بالفعل في نشرتنا البريدية!"},
                status=status.HTTP_200_OK,
            )
        serializer = NewsletterSubscriberSerializer(data={"email": email})
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(
            {"message": "شكراً لاشتراكك! ستصلك أحدث العروض ونصائح العناية بالنباتات."},
            status=status.HTTP_201_CREATED,
        )


class ContactMessageViewSet(viewsets.ModelViewSet):
    """Public contact form submission & Admin inbox."""

    serializer_class = ContactMessageSerializer

    def get_permissions(self):
        if self.action == "create":
            return [permissions.AllowAny()]
        return [IsAdminOrStaffUser()]

    def get_queryset(self):
        return ContactMessage.objects.all().order_by("-created_at")

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(
            {"message": "تم استلام رسالتك بنجاح وسنقوم بالرد عليك في أقرب وقت."},
            status=status.HTTP_201_CREATED,
        )


class AdminDashboardOverviewView(APIView):
    """Admin dashboard KPIs, low-stock alerts, recent orders, and sales analytics."""

    permission_classes = [IsAdminOrStaffUser]

    def get(self, request):
        non_cancelled = Order.objects.exclude(status=Order.Status.CANCELLED)
        total_sales = non_cancelled.aggregate(
            total=Coalesce(
                Sum("total_amount"),
                Value(Decimal("0.00")),
                output_field=DecimalField(max_digits=14, decimal_places=2),
            )
        )["total"]

        total_orders = Order.objects.count()
        total_products = Product.objects.count()
        total_customers = User.objects.filter(role=User.Role.CUSTOMER).count()
        pending_orders = Order.objects.filter(
            status__in=[Order.Status.NEW, Order.Status.UNDER_REVIEW]
        ).count()
        pending_inquiries = ServiceInquiry.objects.filter(
            status=ServiceInquiry.Status.NEW
        ).count()

        low_stock_products = (
            Product.objects.filter(stock_quantity__lte=5, is_active=True)
            .select_related("category")
            .prefetch_related("images")
            .order_by("stock_quantity")[:8]
        )

        recent_orders = (
            Order.objects.prefetch_related("items", "payment")
            .order_by("-created_at")[:6]
        )

        # Last 14 days sales chart series
        today = timezone.localdate()
        start_date = today - timedelta(days=13)
        daily_qs = (
            non_cancelled.filter(created_at__date__gte=start_date)
            .annotate(day=TruncDate("created_at"))
            .values("day")
            .annotate(
                sales=Coalesce(
                    Sum("total_amount"),
                    Value(Decimal("0.00")),
                    output_field=DecimalField(max_digits=12, decimal_places=2),
                ),
                orders_count=Count("id"),
            )
            .order_by("day")
        )
        daily_map = {row["day"]: row for row in daily_qs}
        sales_chart = []
        for offset in range(14):
            d = start_date + timedelta(days=offset)
            row = daily_map.get(d)
            sales_chart.append(
                {
                    "date": d.isoformat(),
                    "label": d.strftime("%m/%d"),
                    "sales": float(row["sales"]) if row else 0.0,
                    "orders": row["orders_count"] if row else 0,
                }
            )

        status_breakdown = [
            {
                "status": code,
                "label": label,
                "count": Order.objects.filter(status=code).count(),
            }
            for code, label in Order.Status.choices
        ]

        return Response(
            {
                "kpis": {
                    "total_sales": float(total_sales),
                    "total_orders": total_orders,
                    "total_products": total_products,
                    "total_customers": total_customers,
                    "pending_orders": pending_orders,
                    "pending_inquiries": pending_inquiries,
                },
                "low_stock_products": ProductListSerializer(
                    low_stock_products, many=True, context={"request": request}
                ).data,
                "recent_orders": OrderSerializer(
                    recent_orders, many=True, context={"request": request}
                ).data,
                "sales_chart": sales_chart,
                "status_breakdown": status_breakdown,
            }
        )
