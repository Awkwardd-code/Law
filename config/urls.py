from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path

from apps.dashboard.admin_views import admin_dashboard_page
from apps.dashboard.views import dashboard_page
from apps.legal_resources.views import legal_resource_detail, legal_resource_list
from apps.accounts.views import (
    ForgotPasswordView,
    google_login,
    google_oauth_callback,
    LoginView,
    LogoutView,
    RegisterView,
    ResetPasswordView,
    VerifyEmailView,
)

urlpatterns = [
    path('admin/', admin.site.urls),
    path('login', LoginView.as_view(), name='auth_login'),
    path('register', RegisterView.as_view(), name='auth_register'),
    path('forgot-password', ForgotPasswordView.as_view(), name='auth_forgot_password'),
    path('reset-password', ResetPasswordView.as_view(), name='auth_reset_password'),
    path('reset-password/<str:token>', ResetPasswordView.as_view(), name='auth_reset_password_with_token'),
    path('logout', LogoutView.as_view(), name='auth_logout'),
    path('verify-email', VerifyEmailView.as_view(), name='auth_verify_email'),
    path('auth/google', google_login, name='google_login'),
    path('auth/google/callback', google_oauth_callback, name='google_oauth_callback'),
    path('', include('apps.pages.urls')),
    path('', include('apps.legal_resources.urls')),
    path('accounts/', include('apps.accounts.urls')),
    path('legal-resources', legal_resource_list, name='legal_resources_alias_list'),
    path('legal-resources/<slug:slug>', legal_resource_detail, name='legal_resources_alias_detail'),
    path('dashboard', dashboard_page, {'page': 'overview'}, name='dashboard_overview'),
    path('dashboard/', include('apps.dashboard.urls')),
    path('admin-dashboard', admin_dashboard_page, {'page': 'overview'}, name='admin_dashboard_home'),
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
