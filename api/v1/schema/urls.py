from django.urls import path

urlpatterns = [
    path('', lambda request: None, name='api_schema_root'),
    path('swagger/', lambda request: None, name='api_schema_swagger'),
    path('redoc/', lambda request: None, name='api_schema_redoc'),
]
