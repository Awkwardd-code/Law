from django.urls import path

from .admin_views import admin_dashboard_page

urlpatterns = [
    path('<slug:page>', admin_dashboard_page, name='admin_dashboard_section'),
]
