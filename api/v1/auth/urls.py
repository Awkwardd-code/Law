from django.urls import path

from apps.accounts import api_views

urlpatterns = [
    path('login', api_views.login_view, name='api_auth_login'),
    path('logout', api_views.logout_view, name='api_auth_logout'),
    path('register', api_views.register_view, name='api_auth_register'),
    path('refresh', api_views.refresh_view, name='api_auth_refresh'),
    path('forgot-password', api_views.forgot_password_view, name='api_auth_forgot_password'),
    path('reset-password', api_views.reset_password_view, name='api_auth_reset_password'),
    path('verify-email', api_views.verify_email_view, name='api_auth_verify_email'),
    path('me', api_views.me_view, name='api_auth_me'),
    path('change-password', api_views.change_password_view, name='api_auth_change_password'),
]
