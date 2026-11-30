from django.urls import path

urlpatterns = [
    path('stats/', lambda request: None, name='api_dashboard_stats'),
    path('activity/', lambda request: None, name='api_dashboard_activity'),
]
