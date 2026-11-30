from django.urls import path

from .views import ForgotPasswordView, LoginView, LogoutView, ProfileView, RegisterView, ResetPasswordView

urlpatterns = [
    path('login/', LoginView.as_view(), name='account_login'),
    path('logout/', LogoutView.as_view(), name='account_logout'),
    path('register/', RegisterView.as_view(), name='account_register'),
    path('forgot-password/', ForgotPasswordView.as_view(), name='account_forgot_password'),
    path('reset-password/', ResetPasswordView.as_view(), name='account_reset_password'),
    path('verify-email/', lambda request: None, name='account_verify_email'),
    path('profile/', ProfileView.as_view(), name='account_profile'),
    path('change-password/', lambda request: None, name='account_change_password'),
]
