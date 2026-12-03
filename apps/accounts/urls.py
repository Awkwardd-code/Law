from django.urls import path

from .api_views import change_password_view
from .views import (
    ForgotPasswordView,
    google_login,
    google_oauth_callback,
    LoginView,
    LogoutView,
    ProfileView,
    RegisterView,
    ResetPasswordView,
    VerifyEmailView,
)

urlpatterns = [
    path('login', LoginView.as_view(), name='account_login'),
    path('logout', LogoutView.as_view(), name='account_logout'),
    path('register', RegisterView.as_view(), name='account_register'),
    path('forgot-password', ForgotPasswordView.as_view(), name='account_forgot_password'),
    path('reset-password', ResetPasswordView.as_view(), name='account_reset_password'),
    path('reset-password/<str:token>', ResetPasswordView.as_view(), name='account_reset_password_with_token'),
    path('verify-email', VerifyEmailView.as_view(), name='account_verify_email'),
    path('profile', ProfileView.as_view(), name='account_profile'),
    path('change-password', change_password_view, name='account_change_password'),
    path('google', google_login, name='account_google_login'),
    path('google/callback', google_oauth_callback, name='account_google_callback'),
]
