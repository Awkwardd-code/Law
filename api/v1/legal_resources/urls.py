from django.urls import path

urlpatterns = [
    path('legal-resources', lambda request: None, name='api_legal_resources_list'),
    path('legal-resources/<int:id>', lambda request: None, name='api_legal_resources_detail'),
    path('legal-resources/categories', lambda request: None, name='api_legal_resource_categories'),
]
