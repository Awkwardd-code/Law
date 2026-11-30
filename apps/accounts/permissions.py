from rest_framework.permissions import BasePermission


class IsSelfOrAdmin(BasePermission):
    """TODO: Allow self-service or administrator access."""

    def has_object_permission(self, request, view, obj):
        return bool(request.user and request.user.is_authenticated and (request.user == obj or request.user.is_staff))
