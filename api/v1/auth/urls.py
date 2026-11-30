from django.urls import path

urlpatterns = [
    path('login/', lambda request: None, name='api_auth_login'),
    path('logout/', lambda request: None, name='api_auth_logout'),
    path('register/', lambda request: None, name='api_auth_register'),
    path('refresh/', lambda request: None, name='api_auth_refresh'),
    path('forgot-password/', lambda request: None, name='api_auth_forgot_password'),
    path('reset-password/', lambda request: None, name='api_auth_reset_password'),
    path('verify-email/', lambda request: None, name='api_auth_verify_email'),
    path('me/', lambda request: None, name='api_auth_me'),
    path('change-password/', lambda request: None, name='api_auth_change_password'),
]
