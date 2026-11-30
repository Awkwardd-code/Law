from django.urls import path

urlpatterns = [
    path('', lambda request: None, name='api_notifications_list'),
    path('<int:id>/read/', lambda request: None, name='api_notifications_read'),
]
