import logging
import time

from django.conf import settings
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.hashers import check_password
from django.urls import reverse
from pymongo.errors import PyMongoError
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response

from .backends import MongoDBAuthenticationBackend
from .forms import (
    ChangePasswordForm,
    ForgotPasswordForm,
    LoginForm,
    RegistrationForm,
    ResetPasswordForm,
    VerificationCodeForm,
)
from .services import (
    AuthServiceError,
    begin_email_verification,
    change_user_password,
    get_password_reset_user,
    get_signup_verification_state,
    request_password_reset,
    resend_email_verification,
    reset_user_password,
    verify_email_code,
)

logger = logging.getLogger(__name__)


def _form_errors(form):
    return form.errors.get_json_data()


def _api_user(user):
    return {
        'id': str(user.pk),
        'email': user.email,
        'username': user.username,
        'first_name': user.first_name,
        'last_name': user.last_name,
        'role': user.role,
    }


@api_view(['POST'])
@permission_classes([AllowAny])
def login_view(request):
    form = LoginForm(request.data)
    if not form.is_valid():
        return Response({'errors': _form_errors(form)}, status=status.HTTP_400_BAD_REQUEST)
    try:
        user = authenticate(
            request,
            username=form.cleaned_data['email'],
            password=form.cleaned_data['password'],
        )
    except (PyMongoError, ValueError):
        logger.exception('API credential sign-in failed.')
        return Response({'detail': 'Sign-in is temporarily unavailable.'}, status=status.HTTP_503_SERVICE_UNAVAILABLE)
    if user is None:
        return Response({'detail': 'The email or password is incorrect.'}, status=status.HTTP_401_UNAUTHORIZED)
    login(request, user, backend='apps.accounts.backends.MongoDBAuthenticationBackend')
    request.session.set_expiry(settings.SESSION_COOKIE_AGE)
    return Response({'user': _api_user(user)}, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([AllowAny])
def register_view(request):
    form = RegistrationForm(request.data)
    if not form.is_valid():
        return Response({'errors': _form_errors(form)}, status=status.HTTP_400_BAD_REQUEST)
    try:
        expires_at = begin_email_verification(form.cleaned_data)
    except AuthServiceError as error:
        if error.status_code in (
            status.HTTP_429_TOO_MANY_REQUESTS,
            status.HTTP_503_SERVICE_UNAVAILABLE,
        ):
            try:
                verification = get_signup_verification_state(form.cleaned_data['email'])
            except AuthServiceError as state_error:
                return Response({'detail': str(state_error)}, status=state_error.status_code)
            if verification:
                request.session['pending_signup_email'] = form.cleaned_data['email']
                request.session['pending_signup_expires_at'] = verification['expires_at']
                request.session['pending_signup_resend_at'] = verification['resend_at']
                payload = {
                    'detail': str(error),
                    'expires_in': max(0, verification['expires_at'] - int(time.time())),
                    'verification_required': True,
                }
                if error.status_code == status.HTTP_503_SERVICE_UNAVAILABLE:
                    payload['email_delivery_failed'] = True
                    return Response(payload, status=status.HTTP_202_ACCEPTED)
                return Response(payload, status=error.status_code)
        return Response({'detail': str(error)}, status=error.status_code)
    request.session['pending_signup_email'] = form.cleaned_data['email']
    request.session['pending_signup_expires_at'] = int(expires_at.timestamp())
    request.session['pending_signup_resend_at'] = int(time.time()) + 60
    return Response({
        'detail': 'Enter the verification code sent to your email.',
        'expires_in': max(0, int(expires_at.timestamp() - time.time())),
        'verification_required': True,
    }, status=status.HTTP_202_ACCEPTED)


@api_view(['POST'])
@permission_classes([AllowAny])
def verify_email_view(request):
    email = request.session.get('pending_signup_email')
    form = VerificationCodeForm(request.data)
    if not email:
        return Response({'detail': 'Your verification request expired. Please register again.'}, status=status.HTTP_400_BAD_REQUEST)
    if request.data.get('action') == 'resend':
        try:
            expires_at = resend_email_verification(email)
        except AuthServiceError as error:
            return Response({'detail': str(error)}, status=error.status_code)
        request.session['pending_signup_expires_at'] = int(expires_at.timestamp())
        request.session['pending_signup_resend_at'] = int(time.time()) + 60
        return Response({
            'detail': 'A new verification code has been sent.',
            'expires_in': max(0, int(expires_at.timestamp() - time.time())),
        })
    if not form.is_valid():
        return Response({'errors': _form_errors(form)}, status=status.HTTP_400_BAD_REQUEST)
    try:
        document = verify_email_code(email, form.cleaned_data['code'])
    except AuthServiceError as error:
        return Response({'detail': str(error)}, status=error.status_code)
    for key in ('pending_signup_email', 'pending_signup_expires_at', 'pending_signup_resend_at'):
        request.session.pop(key, None)
    user = MongoDBAuthenticationBackend.user_from_document(document)
    login(request, user, backend='apps.accounts.backends.MongoDBAuthenticationBackend')
    request.session.set_expiry(settings.SESSION_COOKIE_AGE)
    return Response({'user': _api_user(user)}, status=status.HTTP_201_CREATED)


@api_view(['POST'])
@permission_classes([AllowAny])
def logout_view(request):
    logout(request)
    response = Response({'detail': 'Signed out.'}, status=status.HTTP_200_OK)
    response['Cache-Control'] = 'no-store'
    return response


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def refresh_view(request):
    request.session.set_expiry(settings.SESSION_COOKIE_AGE)
    return Response({'detail': 'Session refreshed.', 'expires_in': settings.SESSION_COOKIE_AGE})


@api_view(['POST'])
@permission_classes([AllowAny])
def forgot_password_view(request):
    form = ForgotPasswordForm(request.data)
    if not form.is_valid():
        return Response({'errors': _form_errors(form)}, status=status.HTTP_400_BAD_REQUEST)
    reset_base_url = request.build_absolute_uri(
        reverse('auth_reset_password_with_token', kwargs={'token': 'TOKEN_PLACEHOLDER'})
    )
    try:
        request_password_reset(
            form.cleaned_data['email'],
            lambda token: reset_base_url.replace('TOKEN_PLACEHOLDER', token),
        )
    except AuthServiceError as error:
        return Response({'detail': str(error)}, status=error.status_code)
    return Response({
        'detail': 'If an account exists for that email, password reset instructions have been sent.',
    }, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([AllowAny])
def reset_password_view(request):
    token = str(request.data.get('token', ''))
    try:
        user_document = get_password_reset_user(token)
    except AuthServiceError as error:
        return Response({'detail': str(error)}, status=status.HTTP_503_SERVICE_UNAVAILABLE)
    if not user_document:
        return Response({'detail': 'This reset link is invalid, expired, or already used.'}, status=status.HTTP_400_BAD_REQUEST)
    user = MongoDBAuthenticationBackend.user_from_document(user_document)
    form = ResetPasswordForm(request.data, user=user)
    if not form.is_valid():
        return Response({'errors': _form_errors(form)}, status=status.HTTP_400_BAD_REQUEST)
    try:
        reset_user_password(token, form.cleaned_data['password'])
    except AuthServiceError as error:
        return Response({'detail': str(error)}, status=error.status_code)
    return Response({'detail': 'Your password has been updated. Sign in with your new password.'})


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def me_view(request):
    return Response({'user': _api_user(request.user)})


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def change_password_view(request):
    form = ChangePasswordForm(request.data, user=request.user)
    if not form.is_valid():
        return Response({'errors': _form_errors(form)}, status=status.HTTP_400_BAD_REQUEST)
    if not check_password(form.cleaned_data['current_password'], request.user.password):
        return Response({'detail': 'The current password is incorrect.'}, status=status.HTTP_400_BAD_REQUEST)
    try:
        change_user_password(request.user.pk, form.cleaned_data['password'], request.user)
    except AuthServiceError as error:
        return Response({'detail': str(error)}, status=status.HTTP_400_BAD_REQUEST)
    return Response({'detail': 'Your password has been updated.'}, status=status.HTTP_200_OK)
