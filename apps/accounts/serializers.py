from rest_framework import serializers

from .models import User


class UserSerializer(serializers.ModelSerializer):
    """TODO: Build full user serialization."""

    class Meta:
        model = User
        fields = ['id', 'email', 'username', 'first_name', 'last_name', 'role']
        read_only_fields = ['id']
