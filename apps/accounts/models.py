from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    """Compatibility model for Django authentication.

    The core business user data is stored in MongoDB via the custom auth backend.
    This Django model is kept only to preserve Django's authentication APIs and the
    admin/session integration without relying on the MySQL ORM.
    """

    id = models.CharField(primary_key=True, max_length=24)
    email = models.EmailField(unique=True)
    phone = models.CharField(max_length=20, blank=True, null=True)
    profile_image = models.ImageField(upload_to='users/', blank=True, null=True)
    role = models.CharField(max_length=30, default='student', blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = False
        verbose_name = 'User'
        verbose_name_plural = 'Users'

    def __str__(self):
        return self.get_full_name() or self.email
