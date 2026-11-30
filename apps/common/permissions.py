from rest_framework.permissions import BasePermission


class IsAdminUser(BasePermission):
    """TODO: Restrict access to admin roles."""

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and getattr(request.user, 'role', None) in {'admin', 'super_admin'})


class IsOwner(BasePermission):
    """TODO: Compare a resource owner with the authenticated user."""

    def has_object_permission(self, request, view, obj):
        return getattr(obj, 'user', None) == request.user
