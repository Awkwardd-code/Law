from django.urls import path

from .views import legal_resource_detail, legal_resource_list

urlpatterns = [
    path('', legal_resource_list, name='legal_resources_list'),
    path('<slug:slug>/', legal_resource_detail, name='legal_resource_detail'),
]
