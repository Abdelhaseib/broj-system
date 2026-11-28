"""Authentication, profile, address, and admin customer views."""

from django.db.models import Count, DecimalField, Sum, Value
from django.db.models.functions import Coalesce
from rest_framework import generics, permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

from config.permissions import IsAdminOrStaffUser
from .models import Address, CustomerProfile, User
from .serializers import (
    AddressSerializer,
    AdminCustomerSerializer,
    AdminLoginSerializer,
    CustomerProfileSerializer,
    LoginSerializer,
    RegisterSerializer,
    UserSerializer,
)


class RegisterView(generics.CreateAPIView):
    """Register a new customer account and return JWT tokens."""

    permission_classes = [permissions.AllowAny]
    serializer_class = RegisterSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        refresh = RefreshToken.for_user(user)
        return Response(
            {
                "user": UserSerializer(user).data,
                "access": str(refresh.access_token),
                "refresh": str(refresh),
            },
            status=status.HTTP_201_CREATED,
        )


class LoginView(APIView):
    """Customer or staff login returning access & refresh JWT tokens."""

    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        return Response(serializer.validated_data, status=status.HTTP_200_OK)


class AdminLoginView(APIView):
    """Dedicated login endpoint enforcing admin/staff role authorization."""

    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = AdminLoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        return Response(serializer.validated_data, status=status.HTTP_200_OK)


class LogoutView(APIView):
    """Blacklist refresh token on logout."""

    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        refresh_token = request.data.get("refresh")
        if refresh_token:
            try:
                token = RefreshToken(refresh_token)
                token.blacklist()
            except Exception:
                pass
        return Response({"message": "تم تسجيل الخروج بنجاح."}, status=status.HTTP_200_OK)


class ProfileView(APIView):
    """Retrieve and update the authenticated user's profile."""

    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        CustomerProfile.objects.get_or_create(user=request.user)
        return Response(UserSerializer(request.user).data)

    def patch(self, request):
        user = request.user
        profile, _ = CustomerProfile.objects.get_or_create(user=user)
        user_fields = {}
        for field in ("full_name", "phone"):
            if field in request.data:
                user_fields[field] = request.data[field]
        if user_fields:
            for k, v in user_fields.items():
                setattr(user, k, v)
            user.save(update_fields=list(user_fields.keys()) + ["updated_at"])

        profile_serializer = CustomerProfileSerializer(
            profile, data=request.data, partial=True
        )
        profile_serializer.is_valid(raise_exception=True)
        profile_serializer.save()
        return Response(UserSerializer(user).data)


class AddressViewSet(viewsets.ModelViewSet):
    """Manage customer saved addresses."""

    serializer_class = AddressSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Address.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class AdminCustomerViewSet(viewsets.ReadOnlyModelViewSet):
    """Admin view for listing customers, contact details, and order history."""

    serializer_class = AdminCustomerSerializer
    permission_classes = [IsAdminOrStaffUser]
    search_fields = ["email", "full_name", "phone"]

    def get_queryset(self):
        return (
            User.objects.filter(role=User.Role.CUSTOMER)
            .select_related("customer_profile")
            .prefetch_related("addresses")
            .annotate(
                orders_count=Count("orders", distinct=True),
                total_spent=Coalesce(
                    Sum("orders__total_amount"),
                    Value(0),
                    output_field=DecimalField(max_digits=12, decimal_places=2),
                ),
            )
            .order_by("-created_at")
        )

    @action(detail=True, methods=["get"])
    def orders(self, request, pk=None):
        from orders.serializers import OrderSerializer

        customer = self.get_object()
        orders = customer.orders.prefetch_related("items__product").order_by("-created_at")
        return Response(OrderSerializer(orders, many=True).data)
