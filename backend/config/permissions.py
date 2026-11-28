"""Shared DRF permissions for role-based access control."""

from rest_framework.permissions import BasePermission, SAFE_METHODS


class IsAdminOrStaffUser(BasePermission):
    """Allow access only to authenticated admin or staff users."""

    message = "ليس لديك صلاحية للوصول إلى لوحة الإدارة."

    def has_permission(self, request, view):
        user = request.user
        if not user or not user.is_authenticated:
            return False
        return bool(
            user.is_staff
            or user.is_superuser
            or getattr(user, "role", None) in ("admin", "staff")
        )


class IsAdminOrReadOnly(BasePermission):
    """Allow read-only access to anyone, write access only to admin/staff."""

    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True
        return IsAdminOrStaffUser().has_permission(request, view)


class IsOwnerOrAdmin(BasePermission):
    """Allow object access only to the owner or an admin/staff user."""

    message = "لا يمكنك الوصول إلى بيانات مستخدم آخر."

    def has_object_permission(self, request, view, obj):
        user = request.user
        if not user or not user.is_authenticated:
            return False
        if IsAdminOrStaffUser().has_permission(request, view):
            return True
        owner = getattr(obj, "user", None)
        if owner is not None:
            return owner == user
        return obj == user
