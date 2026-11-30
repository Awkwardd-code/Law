from django.db import models


class Notification(models.Model):
    """TODO: Add notifications and read state."""
    user = models.ForeignKey('accounts.User', on_delete=models.CASCADE, related_name='notifications')
    notification_type = models.CharField(max_length=50, default='system')
    message = models.TextField()
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)


class NotificationPreference(models.Model):
    user = models.ForeignKey('accounts.User', on_delete=models.CASCADE, related_name='notification_preferences')
    assignment = models.BooleanField(default=True)
    course = models.BooleanField(default=True)
