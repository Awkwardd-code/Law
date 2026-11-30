from django.shortcuts import render
from django.views.generic import TemplateView


class LoginView(TemplateView):
    """TODO: Render login page and handle auth flow."""
    template_name = 'accounts/login.html'


class RegisterView(TemplateView):
    """TODO: Render signup page and validate registration."""
    template_name = 'accounts/register.html'


class ProfileView(TemplateView):
    """TODO: Display authenticated profile."""
    template_name = 'accounts/profile.html'


class ForgotPasswordView(TemplateView):
    template_name = 'accounts/forgot_password.html'


class ResetPasswordView(TemplateView):
    template_name = 'accounts/reset_password.html'


class LogoutView(TemplateView):
    template_name = 'accounts/logout.html'
