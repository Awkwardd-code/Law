from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path

from apps.accounts.views import (
    ForgotPasswordView,
    LoginView,
    LogoutView,
    RegisterView,
    ResetPasswordView,
)

urlpatterns = [
    path('admin/', admin.site.urls),
    path('login/', LoginView.as_view(), name='auth_login'),
    path('register/', RegisterView.as_view(), name='auth_register'),
    path('forgot-password/', ForgotPasswordView.as_view(), name='auth_forgot_password'),
    path('reset-password/', ResetPasswordView.as_view(), name='auth_reset_password'),
    path('logout/', LogoutView.as_view(), name='auth_logout'),
    path('', include('apps.pages.urls')),
    path('accounts/', include('apps.accounts.urls')),
    path('legal-resources/', include('apps.legal_resources.urls')),
    path('dashboard/', include('apps.dashboard.urls')),
    path('admin-dashboard/', include('apps.dashboard.admin_urls')),
    path('api/', include('api.urls')),
]

handler400 = 'apps.pages.views.bad_request'
handler403 = 'apps.pages.views.permission_denied'
handler404 = 'apps.pages.views.page_not_found'
handler500 = 'apps.pages.views.server_error'

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
