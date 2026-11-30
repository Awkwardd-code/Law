from django.contrib.auth.base_user import BaseUserManager


class UserManager(BaseUserManager):
    """TODO: Replace with role-aware user creation logic."""

    def create_user(self, email, password=None, **extra_fields):
        return super().create_user(email=email, password=password, **extra_fields)
