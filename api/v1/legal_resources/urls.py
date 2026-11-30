from django.urls import path

urlpatterns = [
    path('', lambda request: None, name='api_legal_resources_list'),
    path('<int:id>/', lambda request: None, name='api_legal_resources_detail'),
    path('categories/', lambda request: None, name='api_legal_resource_categories'),
]
