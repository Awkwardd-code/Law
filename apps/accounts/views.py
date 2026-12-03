import base64
import hashlib
import hmac
import json
import logging
import secrets
import time
from urllib.error import URLError
from urllib.parse import urlencode
from urllib.request import Request, urlopen

from django.conf import settings
from django.contrib import messages
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.mixins import LoginRequiredMixin
from django.shortcuts import redirect, render
from django.urls import reverse
from django.utils.http import url_has_allowed_host_and_scheme
from django.views import View
from django.views.generic import TemplateView
from pymongo.errors import PyMongoError

from .backends import MongoDBAuthenticationBackend
from .forms import (
    ForgotPasswordForm,
    LoginForm,
    RegistrationForm,
    ResetPasswordForm,
    VerificationCodeForm,
)
from .services import (
    AuthServiceError,
    begin_email_verification,
    create_google_user,
    get_password_reset_user,
    get_signup_verification_state,
    request_password_reset,
    resend_email_verification,
    reset_user_password,
    verify_email_code,
)

logger = logging.getLogger(__name__)
GOOGLE_AUTHORIZE_URL = 'https://accounts.google.com/o/oauth2/v2/auth'
GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token'
GOOGLE_USERINFO_URL = 'https://www.googleapis.com/oauth2/v2/userinfo'
GOOGLE_STATE_TTL = 600


class GoogleOAuthError(Exception):
    """Raised when a Google OAuth response cannot be trusted or completed."""


def _google_oauth_enabled():
    return bool(settings.GOOGLE_OAUTH_CLIENT_ID and settings.GOOGLE_OAUTH_CLIENT_SECRET)


def _auth_context(**extra):
    return {'google_oauth_enabled': _google_oauth_enabled(), **extra}


def _safe_redirect(request, candidate, fallback):
    if candidate and url_has_allowed_host_and_scheme(
        candidate,
        allowed_hosts={request.get_host()},
        require_https=request.is_secure(),
    ):
        return candidate
    return reverse(fallback)


def _login_user(request, user):
    login(request, user, backend='apps.accounts.backends.MongoDBAuthenticationBackend')
    request.session.set_expiry(settings.SESSION_COOKIE_AGE)


class LoginView(View):
    template_name = 'accounts/login.html'

    def get(self, request):
        if request.user.is_authenticated:
            return redirect('dashboard_overview')
        form = LoginForm()
        return render(request, self.template_name, _auth_context(
            form=form,
            next_url=request.GET.get('next', ''),
        ))

    def post(self, request):
        form = LoginForm(request.POST)
        if form.is_valid():
            try:
                user = authenticate(
                    request,
                    username=form.cleaned_data['email'],
                    password=form.cleaned_data['password'],
                )
            except (PyMongoError, ValueError):
                logger.exception('Credential sign-in failed because the auth database was unavailable.')
                form.add_error(None, 'Sign-in is temporarily unavailable. Please try again later.')
            else:
                if user is None:
                    form.add_error(None, 'The email or password is incorrect.')
                else:
                    _login_user(request, user)
                    candidate = request.POST.get('next') or request.GET.get('next')
                    return redirect(_safe_redirect(request, candidate, 'dashboard_overview'))

        return render(request, self.template_name, _auth_context(
            form=form,
            next_url=request.POST.get('next', ''),
        ), status=400 if form.errors else 200)


class RegisterView(View):
    template_name = 'accounts/register.html'

    def _render(self, request, form=None, status=200):
        email = request.session.get('pending_signup_email')
        expires_at = request.session.get('pending_signup_expires_at')
        resend_at = request.session.get('pending_signup_resend_at')
        return render(request, self.template_name, _auth_context(
            form=form or RegistrationForm(),
            verification_pending=bool(email and expires_at),
            verification_email=email,
            verification_expires_at=expires_at or 0,
            verification_resend_at=resend_at or 0,
        ), status=status)

    def get(self, request):
        if request.user.is_authenticated:
            return redirect('dashboard_overview')
        return self._render(request)

    def post(self, request):
        form = RegistrationForm(request.POST)
        if not form.is_valid():
            return self._render(request, form=form, status=400)
        try:
            expires_at = begin_email_verification(form.cleaned_data)
        except AuthServiceError as error:
            if error.status_code in (429, 503):
                try:
                    verification = get_signup_verification_state(form.cleaned_data['email'])
                except AuthServiceError as state_error:
                    form.add_error(None, str(state_error))
                    return self._render(request, form=form, status=state_error.status_code)
                if verification:
                    request.session['pending_signup_email'] = form.cleaned_data['email']
                    request.session['pending_signup_expires_at'] = verification['expires_at']
                    request.session['pending_signup_resend_at'] = verification['resend_at']
                    if error.status_code == 429:
                        messages.info(
                            request,
                            'A verification code is already active. Check your inbox and spam folder, '
                            'or request another when the timer allows.',
                        )
                    else:
                        form.add_error(None, str(error))
                    return self._render(request, form=form)
            form.add_error(None, str(error))
            return self._render(request, form=form, status=error.status_code)
        request.session['pending_signup_email'] = form.cleaned_data['email']
        request.session['pending_signup_expires_at'] = int(expires_at.timestamp())
        request.session['pending_signup_resend_at'] = int(time.time()) + 60
        messages.success(request, 'We sent an 8-character verification code to your email address.')
        return self._render(request)


class VerifyEmailView(View):
    def post(self, request):
        email = request.session.get('pending_signup_email')
        if not email:
            messages.error(request, 'Your verification request expired. Please register again.')
            return redirect('auth_register')

        if request.POST.get('action') == 'resend':
            try:
                expires_at = resend_email_verification(email)
            except AuthServiceError as error:
                messages.error(request, str(error))
            else:
                request.session['pending_signup_expires_at'] = int(expires_at.timestamp())
                request.session['pending_signup_resend_at'] = int(time.time()) + 60
                messages.success(request, 'A new verification code has been sent.')
            return redirect('auth_register')

        form = VerificationCodeForm(request.POST)
        if not form.is_valid():
            messages.error(request, form.errors['code'][0])
            return redirect('auth_register')
        try:
            user_document = verify_email_code(email, form.cleaned_data['code'])
        except AuthServiceError as error:
            messages.error(request, str(error))
            return redirect('auth_register')
        except PyMongoError:
            logger.exception('Signup verification database operation failed.')
            messages.error(request, 'We could not verify your code right now. Please try again.')
            return redirect('auth_register')

        request.session.pop('pending_signup_email', None)
        request.session.pop('pending_signup_expires_at', None)
        request.session.pop('pending_signup_resend_at', None)
        user = MongoDBAuthenticationBackend.user_from_document(user_document)
        _login_user(request, user)
        messages.success(request, 'Your email is verified. Welcome to Law Anweshon.')
        return redirect('dashboard_overview')


class ForgotPasswordView(View):
    template_name = 'accounts/forgot_password.html'

    def get(self, request):
        return render(request, self.template_name, _auth_context(
            form=ForgotPasswordForm(),
            email_sent=False,
        ))

    def post(self, request):
        form = ForgotPasswordForm(request.POST)
        email_sent = False
        response_status = 200
        if form.is_valid():
            reset_path = reverse('auth_reset_password_with_token', kwargs={'token': 'TOKEN_PLACEHOLDER'})
            reset_base_url = request.build_absolute_uri(reset_path)
            try:
                email_sent = request_password_reset(
                    form.cleaned_data['email'],
                    lambda token: reset_base_url.replace('TOKEN_PLACEHOLDER', token),
                )
            except AuthServiceError as error:
                form.add_error(None, str(error))
                response_status = error.status_code
        if form.errors and response_status == 200:
            response_status = 400
        return render(request, self.template_name, _auth_context(
            form=form,
            email_sent=email_sent,
            submitted=form.is_valid() and not form.errors,
        ), status=response_status)


class ResetPasswordView(View):
    template_name = 'accounts/reset_password.html'

    def _render(self, request, token, form=None, status=200):
        response_status = status
        try:
            user = get_password_reset_user(token)
        except AuthServiceError as error:
            messages.error(request, str(error))
            user = None
            response_status = error.status_code
        return render(request, self.template_name, _auth_context(
            form=form or ResetPasswordForm(user=user),
            token=token,
            token_valid=bool(user),
        ), status=response_status)

    def get(self, request, token=None):
        if not token:
            messages.error(request, 'Use the password reset link sent to your email.')
            return redirect('auth_forgot_password')
        return self._render(request, token)

    def post(self, request, token=None):
        if not token:
            messages.error(request, 'Use the password reset link sent to your email.')
            return redirect('auth_forgot_password')
        try:
            user = get_password_reset_user(token)
        except AuthServiceError as error:
            messages.error(request, str(error))
            return self._render(request, token, status=503)
        if not user:
            return self._render(request, token, status=400)
        form = ResetPasswordForm(request.POST, user=MongoDBAuthenticationBackend.user_from_document(user))
        if not form.is_valid():
            return self._render(request, token, form=form, status=400)
        try:
            reset_user_password(token, form.cleaned_data['password'])
        except AuthServiceError as error:
            form.add_error(None, str(error))
            return self._render(request, token, form=form, status=error.status_code)
        messages.success(request, 'Your password has been updated. Sign in with your new password.')
        return redirect('auth_login')


class LogoutView(View):
    template_name = 'accounts/logout.html'

    def get(self, request):
        if request.user.is_authenticated:
            return redirect('dashboard_overview')
        return render(request, self.template_name)

    def post(self, request):
        logout(request)
        response = render(request, self.template_name)
        response['Cache-Control'] = 'no-store'
        return response


class ProfileView(LoginRequiredMixin, TemplateView):
    template_name = 'dashboard/workspace.html'

    def get(self, request, *args, **kwargs):
        return redirect('dashboard_profile')


def _google_redirect_uri(request):
    configured_uri = settings.GOOGLE_OAUTH_REDIRECT_URI
    if configured_uri:
        return configured_uri
    return request.build_absolute_uri(reverse('google_oauth_callback'))


def google_login(request):
    if not _google_oauth_enabled():
        messages.error(request, 'Google sign-in is not configured yet.')
        return redirect('auth_login')
    state = secrets.token_urlsafe(32)
    verifier = secrets.token_urlsafe(64)
    challenge = base64.urlsafe_b64encode(hashlib.sha256(verifier.encode('ascii')).digest()).rstrip(b'=').decode('ascii')
    request.session['google_oauth_state'] = state
    request.session['google_oauth_verifier'] = verifier
    request.session['google_oauth_started_at'] = int(time.time())
    request.session['google_oauth_next'] = request.GET.get('next', '')
    params = {
        'client_id': settings.GOOGLE_OAUTH_CLIENT_ID,
        'redirect_uri': _google_redirect_uri(request),
        'response_type': 'code',
        'scope': 'openid email profile',
        'state': state,
        'code_challenge': challenge,
        'code_challenge_method': 'S256',
        'prompt': 'select_account',
    }
    return redirect(f'{GOOGLE_AUTHORIZE_URL}?{urlencode(params)}')


def _google_request(url, data=None, headers=None):
    request = Request(url, data=data, headers=headers or {})
    try:
        with urlopen(request, timeout=10) as response:
            payload = json.loads(response.read().decode('utf-8'))
            if not isinstance(payload, dict):
                raise GoogleOAuthError('Google returned an invalid sign-in response.')
            return payload
    except GoogleOAuthError:
        raise
    except (URLError, TimeoutError, UnicodeDecodeError, json.JSONDecodeError):
        logger.exception('Google OAuth HTTP request failed.')
        raise GoogleOAuthError('Google sign-in could not be completed. Please try again.') from None


def _exchange_google_code(request, code, verifier):
    token_payload = _google_request(
        GOOGLE_TOKEN_URL,
        data=urlencode({
            'code': code,
            'client_id': settings.GOOGLE_OAUTH_CLIENT_ID,
            'client_secret': settings.GOOGLE_OAUTH_CLIENT_SECRET,
            'redirect_uri': _google_redirect_uri(request),
            'grant_type': 'authorization_code',
            'code_verifier': verifier,
        }).encode('ascii'),
        headers={'Content-Type': 'application/x-www-form-urlencoded'},
    )
    access_token = token_payload.get('access_token')
    if not access_token:
        raise GoogleOAuthError('Google did not return an access token. Please try again.')
    user_info = _google_request(
        GOOGLE_USERINFO_URL,
        headers={'Authorization': f'Bearer {access_token}'},
    )
    if not user_info.get('id') or not user_info.get('email') or user_info.get('verified_email') is not True:
        raise GoogleOAuthError('Google did not verify the email address for this account.')
    return user_info


def google_oauth_callback(request):
    expected_state = request.session.pop('google_oauth_state', '')
    verifier = request.session.pop('google_oauth_verifier', '')
    started_at = request.session.pop('google_oauth_started_at', 0)
    candidate = request.session.pop('google_oauth_next', '')
    state = request.GET.get('state', '')
    code = request.GET.get('code', '')
    if (
        not expected_state
        or not state
        or not state.isascii()
        or not hmac.compare_digest(expected_state, state)
        or not started_at
        or time.time() - started_at > GOOGLE_STATE_TTL
    ):
        messages.error(request, 'The Google sign-in request expired or could not be verified. Please try again.')
        return redirect('auth_login')
    if request.GET.get('error'):
        messages.error(request, 'Google sign-in was cancelled or declined.')
        return redirect('auth_login')
    if not code or not verifier or not _google_oauth_enabled():
        messages.error(request, 'Google sign-in could not be completed. Please try again.')
        return redirect('auth_login')
    try:
        user_info = _exchange_google_code(request, code, verifier)
        user_document = create_google_user(user_info)
    except (GoogleOAuthError, AuthServiceError) as error:
        messages.error(request, str(error))
        return redirect('auth_login')
    except PyMongoError:
        logger.exception('Google sign-in account lookup failed.')
        messages.error(request, 'Google sign-in is temporarily unavailable. Please try again later.')
        return redirect('auth_login')

    user = MongoDBAuthenticationBackend.user_from_document(user_document)
    _login_user(request, user)
    messages.success(request, 'You are signed in with Google.')
    return redirect(_safe_redirect(request, candidate, 'dashboard_overview'))
