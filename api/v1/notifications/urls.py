from django.urls import path

urlpatterns = [
    path('notifications', lambda request: None, name='api_notifications_list'),
    path('notifications/<int:id>/read', lambda request: None, name='api_notifications_read'),
]
