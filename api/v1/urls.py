from django.urls import include, path

urlpatterns = [
    path('auth/', include('api.v1.auth.urls')),
    path('dashboard/', include('api.v1.dashboard.urls')),
    path('legal-resources/', include('api.v1.legal_resources.urls')),
    path('notifications/', include('api.v1.notifications.urls')),
    path('contact/', include('api.v1.contact.urls')),
    path('schema/', include('api.v1.schema.urls')),
]
