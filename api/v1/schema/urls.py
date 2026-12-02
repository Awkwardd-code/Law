from django.urls import path

urlpatterns = [
    path('schema', lambda request: None, name='api_schema_root'),
    path('schema/swagger', lambda request: None, name='api_schema_swagger'),
    path('schema/redoc', lambda request: None, name='api_schema_redoc'),
]
