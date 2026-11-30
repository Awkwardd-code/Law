from django.db import models


class ContactMessage(models.Model):
    """TODO: Implement the contact form data model."""
    name = models.CharField(max_length=255, blank=True)
    email = models.EmailField()
    message = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
