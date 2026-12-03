from datetime import timedelta
from importlib import import_module
from unittest.mock import MagicMock, patch

from django.conf import settings
from django.contrib.auth.hashers import check_password, make_password
from django.test import TestCase, override_settings
from django.urls import reverse
from django.utils import timezone
from bson import ObjectId
from pymongo.errors import DuplicateKeyError, PyMongoError

from .forms import RegistrationForm
from .models import User
from apps.common.email.templates import render_password_reset_email, render_verification_email
from .services import (
    AuthServiceError,
    begin_email_verification,
    create_google_user,
    get_password_reset_user,
    get_signup_verification_state,
    request_password_reset,
    reset_user_password,
    verify_email_code,
)


def build_user():
    user = User()
    user.id = '507f1f77bcf86cd799439011'
    user.pk = user.id
    user.email = 'member@example.com'
    user.username = 'member'
    user.first_name = 'Jane'
    user.last_name = 'Doe'
    user.password = make_password('ExistingStrongPassword#2026')
    user.role = 'student'
    user.is_active = True
    user.is_staff = False
    user.is_superuser = False
    return user


class AccountTests(TestCase):
    def test_auth_email_templates_are_branded_and_escape_reset_urls(self):
        verification = render_verification_email({'code': 'AB12CD34'})
        reset = render_password_reset_email({
            'reset_url': 'https://example.test/reset/token?source=email&next=home',
        })

        self.assertIn('LAW ANWESHON', verification)
        self.assertIn('AB12CD34', verification)
        self.assertIn('5 minutes', verification)
        self.assertIn('Reset my password', reset)
        self.assertIn('30 minutes', reset)
        self.assertIn(
            'href="https://example.test/reset/token?source=email&amp;next=home"',
            reset,
        )

    def test_public_auth_routes_render_their_pages(self):
        pages = (
            ('/login', 'Welcome Back'),
            ('/register', 'Join the Global Legal Community'),
            ('/forgot-password', 'Forgot Your Password?'),
            ('/logout', "You're Signed Out"),
        )
        for path, heading in pages:
            with self.subTest(path=path):
                response = self.client.get(path)
                self.assertEqual(response.status_code, 200)
                self.assertContains(response, heading)

        for path in ('/reset-password', '/accounts/reset-password'):
            with self.subTest(path=path):
                self.assertRedirects(
                    self.client.get(path),
                    '/forgot-password',
                    fetch_redirect_response=False,
                )

    def test_existing_account_routes_remain_available(self):
        paths = (
            '/accounts/login',
            '/accounts/register',
            '/accounts/forgot-password',
            '/accounts/logout',
        )
        for path in paths:
            with self.subTest(path=path):
                self.assertEqual(self.client.get(path).status_code, 200)

    def test_registration_rejects_short_or_mismatched_passwords(self):
        data = {
            'full_name': 'Jane Doe',
            'email': 'jane@example.com',
            'username': 'janedoe',
            'profile_type': '',
            'password': 'short',
            'confirm_password': 'different',
            'terms': 'on',
        }
        form = RegistrationForm(data)
        self.assertFalse(form.is_valid())
        self.assertIn('password', form.errors)
        self.assertIn('confirm_password', form.errors)

    def test_registration_starts_email_verification_and_renders_modal(self):
        data = {
            'full_name': 'Jane Doe',
            'email': 'Jane@Example.com',
            'username': 'JaneDoe',
            'profile_type': 'Legal Writer',
            'password': 'CorrectHorseBatteryStaple!42',
            'confirm_password': 'CorrectHorseBatteryStaple!42',
            'terms': 'on',
        }
        expires_at = timezone.now() + timedelta(minutes=5)
        with (
            patch('apps.accounts.views.begin_email_verification', return_value=expires_at),
            patch('apps.accounts.signals.get_database', return_value=MagicMock()),
        ):
            response = self.client.post(reverse('auth_register'), data)

        self.assertEqual(response.status_code, 200)
        self.assertContains(response, 'data-otp-modal role="dialog"')
        self.assertContains(response, 'Verify your email')
        self.assertContains(response, 'data-expiry="')
        self.assertContains(response, 'jane@example.com')
        self.assertEqual(self.client.session['pending_signup_email'], 'jane@example.com')

    def test_registration_cooldown_restores_modal_from_pending_database_record(self):
        data = {
            'full_name': 'Jane Doe',
            'email': 'jane@example.com',
            'username': 'janedoe',
            'profile_type': '',
            'password': 'CorrectHorseBatteryStaple!42',
            'confirm_password': 'CorrectHorseBatteryStaple!42',
            'terms': 'on',
        }
        now = timezone.now()
        state = {
            'expires_at': int((now + timedelta(minutes=4)).timestamp()),
            'resend_at': int((now + timedelta(seconds=20)).timestamp()),
        }
        with (
            patch(
                'apps.accounts.views.begin_email_verification',
                side_effect=AuthServiceError(
                    'A verification code was just sent.',
                    status_code=429,
                ),
            ),
            patch('apps.accounts.views.get_signup_verification_state', return_value=state),
            patch('apps.accounts.signals.get_database', return_value=MagicMock()),
        ):
            response = self.client.post(reverse('auth_register'), data)

        self.assertEqual(response.status_code, 200)
        self.assertContains(response, 'data-otp-modal role="dialog"')
        self.assertContains(response, 'jane@example.com')
        self.assertEqual(self.client.session['pending_signup_email'], 'jane@example.com')
        self.assertEqual(self.client.session['pending_signup_expires_at'], state['expires_at'])
        self.assertEqual(self.client.session['pending_signup_resend_at'], state['resend_at'])

    def test_registration_delivery_error_restores_existing_pending_signup(self):
        data = {
            'full_name': 'Jane Doe',
            'email': 'jane@example.com',
            'username': 'janedoe',
            'profile_type': '',
            'password': 'CorrectHorseBatteryStaple!42',
            'confirm_password': 'CorrectHorseBatteryStaple!42',
            'terms': 'on',
        }
        state = {
            'expires_at': int((timezone.now() + timedelta(minutes=4)).timestamp()),
            'resend_at': int((timezone.now() + timedelta(seconds=20)).timestamp()),
        }
        with (
            patch(
                'apps.accounts.views.begin_email_verification',
                side_effect=AuthServiceError(
                    'We could not send the verification email.',
                    status_code=503,
                ),
            ),
            patch('apps.accounts.views.get_signup_verification_state', return_value=state),
            patch('apps.accounts.signals.get_database', return_value=MagicMock()),
        ):
            response = self.client.post(reverse('auth_register'), data)

        self.assertEqual(response.status_code, 200)
        self.assertContains(response, 'data-otp-modal role="dialog"')
        self.assertEqual(self.client.session['pending_signup_email'], 'jane@example.com')

    def test_correct_email_code_creates_session_and_redirects_to_dashboard(self):
        user_document = {
            '_id': '507f1f77bcf86cd799439011',
            'email': 'jane@example.com',
            'username': 'janedoe',
            'first_name': 'Jane',
            'last_name': 'Doe',
            'password': make_password('CorrectHorseBatteryStaple!42'),
            'is_active': True,
            'email_verified': True,
            'role': 'student',
        }
        session = self.client.session
        session['pending_signup_email'] = 'jane@example.com'
        session['pending_signup_expires_at'] = int((timezone.now() + timedelta(minutes=5)).timestamp())
        session.save()
        with patch(
            'apps.accounts.views.verify_email_code',
            return_value=user_document,
        ), patch('apps.accounts.signals.get_database', return_value=MagicMock()):
            response = self.client.post(reverse('auth_verify_email'), {'code': 'A1B2C3D4'})

        self.assertRedirects(response, reverse('dashboard_overview'), fetch_redirect_response=False)
        self.assertEqual(self.client.session['_auth_user_id'], user_document['_id'])
        self.assertNotIn('pending_signup_email', self.client.session)
        self.assertEqual(self.client.session.get_expiry_age(), 7 * 24 * 60 * 60)

    def test_login_sets_seven_day_session_and_redirects_to_dashboard(self):
        user = build_user()
        with (
            patch('apps.accounts.views.authenticate', return_value=user),
            patch('apps.accounts.signals.get_database', return_value=MagicMock()),
        ):
            response = self.client.post(reverse('auth_login'), {
                'email': user.email,
                'password': 'ExistingStrongPassword#2026',
            })

        self.assertRedirects(response, reverse('dashboard_overview'), fetch_redirect_response=False)
        self.assertEqual(self.client.session.get_expiry_age(), 7 * 24 * 60 * 60)

    def test_login_failure_shows_credential_error(self):
        with patch('apps.accounts.views.authenticate', return_value=None):
            response = self.client.post(reverse('auth_login'), {
                'email': 'member@example.com',
                'password': 'incorrect-password',
            })

        self.assertEqual(response.status_code, 400)
        self.assertContains(response, 'The email or password is incorrect.', status_code=400)

    def test_google_sign_in_uses_state_and_pkce_and_rejects_tampered_state(self):
        with override_settings(
            GOOGLE_OAUTH_CLIENT_ID='test-client-id',
            GOOGLE_OAUTH_CLIENT_SECRET='test-client-secret',
            GOOGLE_OAUTH_REDIRECT_URI='',
        ):
            response = self.client.get(reverse('google_login'))
            self.assertEqual(response.status_code, 302)
            self.assertIn('code_challenge_method=S256', response['Location'])
            state = self.client.session['google_oauth_state']
            self.assertTrue(self.client.session['google_oauth_verifier'])

            callback = self.client.get(reverse('google_oauth_callback'), {
                'state': state + 'tampered',
                'code': 'authorization-code',
            })

        self.assertRedirects(callback, reverse('auth_login'), fetch_redirect_response=False)

    def test_google_button_is_available_on_both_login_and_registration_pages(self):
        with override_settings(
            GOOGLE_OAUTH_CLIENT_ID='test-client-id',
            GOOGLE_OAUTH_CLIENT_SECRET='test-client-secret',
        ):
            login_response = self.client.get(reverse('auth_login'))
            register_response = self.client.get(reverse('auth_register'))

        self.assertContains(login_response, 'Continue with Google')
        self.assertContains(register_response, 'Continue with Google')

    def test_google_button_preserves_login_next_destination(self):
        with override_settings(
            GOOGLE_OAUTH_CLIENT_ID='test-client-id',
            GOOGLE_OAUTH_CLIENT_SECRET='test-client-secret',
        ):
            response = self.client.get(reverse('auth_login'), {'next': '/dashboard/profile'})

        self.assertContains(response, 'href="/auth/google?next=/dashboard/profile"')

    def test_google_callback_creates_a_session_after_verified_identity(self):
        user_document = {
            '_id': '507f1f77bcf86cd799439011',
            'email': 'jane@example.com',
            'username': 'janedoe',
            'first_name': 'Jane',
            'last_name': 'Doe',
            'password': make_password(None),
            'is_active': True,
            'email_verified': True,
            'role': 'student',
        }
        with (
            override_settings(
                GOOGLE_OAUTH_CLIENT_ID='test-client-id',
                GOOGLE_OAUTH_CLIENT_SECRET='test-client-secret',
                GOOGLE_OAUTH_REDIRECT_URI='',
            ),
            patch('apps.accounts.signals.get_database', return_value=MagicMock()),
        ):
            self.client.get(reverse('google_login'))
            state = self.client.session['google_oauth_state']
            with (
                patch('apps.accounts.views._exchange_google_code', return_value={'email': 'jane@example.com'}),
                patch('apps.accounts.views.create_google_user', return_value=user_document),
            ):
                response = self.client.get(reverse('google_oauth_callback'), {
                    'state': state,
                    'code': 'authorization-code',
                })

        self.assertRedirects(response, reverse('dashboard_overview'), fetch_redirect_response=False)
        self.assertEqual(self.client.session['_auth_user_id'], user_document['_id'])
        self.assertEqual(self.client.session.get_expiry_age(), 7 * 24 * 60 * 60)

    def test_google_button_is_hidden_until_credentials_are_configured(self):
        with override_settings(GOOGLE_OAUTH_CLIENT_ID='', GOOGLE_OAUTH_CLIENT_SECRET=''):
            response = self.client.get(reverse('auth_login'))
        self.assertNotContains(response, 'Continue with Google')
        with override_settings(GOOGLE_OAUTH_CLIENT_ID='client-id', GOOGLE_OAUTH_CLIENT_SECRET='client-secret'):
            response = self.client.get(reverse('auth_login'))
        self.assertContains(response, 'Continue with Google')

    def test_api_auth_routes_return_http_responses(self):
        self.assertEqual(self.client.get('/api/v1/auth/login').status_code, 405)
        response = self.client.get('/api/v1/auth/me')
        self.assertEqual(response.status_code, 403)

    def test_api_forgot_password_returns_generic_success_for_unknown_email(self):
        with patch('apps.accounts.api_views.request_password_reset', return_value=False) as request_reset:
            response = self.client.post(
                '/api/v1/auth/forgot-password',
                {'email': 'unknown@example.com'},
                content_type='application/json',
            )

        self.assertEqual(response.status_code, 200)
        self.assertIn('If an account exists', response.json()['detail'])
        request_reset.assert_called_once()

    def test_api_forgot_password_reports_mail_service_failure(self):
        with patch(
            'apps.accounts.api_views.request_password_reset',
            side_effect=AuthServiceError('Mail service unavailable.', status_code=503),
        ):
            response = self.client.post(
                '/api/v1/auth/forgot-password',
                {'email': 'member@example.com'},
                content_type='application/json',
            )

        self.assertEqual(response.status_code, 503)
        self.assertEqual(response.json()['detail'], 'Mail service unavailable.')

    def test_web_forgot_password_reports_mail_service_failure(self):
        with patch(
            'apps.accounts.views.request_password_reset',
            side_effect=AuthServiceError('Mail service unavailable.', status_code=503),
        ):
            response = self.client.post(
                '/forgot-password',
                {'email': 'member@example.com'},
            )

        self.assertEqual(response.status_code, 503)
        self.assertContains(response, 'Mail service unavailable.', status_code=503)

    def test_api_registration_starts_session_bound_email_verification(self):
        data = {
            'full_name': 'Jane Doe',
            'email': 'Jane@Example.com',
            'username': 'JaneDoe',
            'profile_type': '',
            'password': 'CorrectHorseBatteryStaple!42',
            'confirm_password': 'CorrectHorseBatteryStaple!42',
            'terms': True,
        }
        expires_at = timezone.now() + timedelta(minutes=5)
        with patch(
            'apps.accounts.api_views.begin_email_verification',
            return_value=expires_at,
        ) as begin_verification:
            response = self.client.post(
                '/api/v1/auth/register',
                data,
                content_type='application/json',
            )

        self.assertEqual(response.status_code, 202)
        self.assertTrue(response.json()['verification_required'])
        self.assertEqual(
            begin_verification.call_args.args[0]['email'],
            'jane@example.com',
        )
        self.assertEqual(self.client.session['pending_signup_email'], 'jane@example.com')
        self.assertIn('pending_signup_resend_at', self.client.session)

    def test_api_registration_reports_email_delivery_failure_as_unavailable(self):
        data = {
            'full_name': 'Jane Doe',
            'email': 'jane@example.com',
            'username': 'janedoe',
            'password': 'CorrectHorseBatteryStaple!42',
            'confirm_password': 'CorrectHorseBatteryStaple!42',
            'terms': True,
        }
        with (
            patch(
                'apps.accounts.api_views.begin_email_verification',
                side_effect=AuthServiceError(
                    'We could not send the verification email.',
                    status_code=503,
                ),
            ),
            patch('apps.accounts.api_views.get_signup_verification_state', return_value=None),
        ):
            response = self.client.post(
                '/api/v1/auth/register',
                data,
                content_type='application/json',
            )

        self.assertEqual(response.status_code, 503)
        self.assertNotIn('pending_signup_email', self.client.session)

    def test_api_registration_cooldown_restores_verification_session(self):
        data = {
            'full_name': 'Jane Doe',
            'email': 'jane@example.com',
            'username': 'janedoe',
            'password': 'CorrectHorseBatteryStaple!42',
            'confirm_password': 'CorrectHorseBatteryStaple!42',
            'terms': True,
        }
        state = {
            'expires_at': int((timezone.now() + timedelta(minutes=4)).timestamp()),
            'resend_at': int((timezone.now() + timedelta(seconds=20)).timestamp()),
        }
        with (
            patch(
                'apps.accounts.api_views.begin_email_verification',
                side_effect=AuthServiceError(
                    'A verification code was just sent.',
                    status_code=429,
                ),
            ),
            patch('apps.accounts.api_views.get_signup_verification_state', return_value=state),
        ):
            response = self.client.post(
                '/api/v1/auth/register',
                data,
                content_type='application/json',
            )

        self.assertEqual(response.status_code, 429)
        self.assertTrue(response.json()['verification_required'])
        self.assertEqual(self.client.session['pending_signup_email'], 'jane@example.com')

    def test_api_registration_delivery_error_restores_pending_verification_session(self):
        data = {
            'full_name': 'Jane Doe',
            'email': 'jane@example.com',
            'username': 'janedoe',
            'password': 'CorrectHorseBatteryStaple!42',
            'confirm_password': 'CorrectHorseBatteryStaple!42',
            'terms': True,
        }
        state = {
            'expires_at': int((timezone.now() + timedelta(minutes=4)).timestamp()),
            'resend_at': int((timezone.now() + timedelta(seconds=20)).timestamp()),
        }
        with (
            patch(
                'apps.accounts.api_views.begin_email_verification',
                side_effect=AuthServiceError(
                    'We could not send the verification email.',
                    status_code=503,
                ),
            ),
            patch('apps.accounts.api_views.get_signup_verification_state', return_value=state),
        ):
            response = self.client.post(
                '/api/v1/auth/register',
                data,
                content_type='application/json',
            )

        self.assertEqual(response.status_code, 202)
        self.assertTrue(response.json()['verification_required'])
        self.assertTrue(response.json()['email_delivery_failed'])
        self.assertEqual(self.client.session['pending_signup_email'], 'jane@example.com')

    def test_api_email_verification_creates_authenticated_session(self):
        user_document = {
            '_id': '507f1f77bcf86cd799439011',
            'email': 'jane@example.com',
            'username': 'janedoe',
            'first_name': 'Jane',
            'last_name': 'Doe',
            'password': make_password('CorrectHorseBatteryStaple!42'),
            'role': 'student',
            'is_active': True,
            'email_verified': True,
        }
        session = self.client.session
        session['pending_signup_email'] = 'jane@example.com'
        session.save()

        with (
            patch('apps.accounts.api_views.verify_email_code', return_value=user_document),
            patch('apps.accounts.signals.get_database', return_value=MagicMock()),
        ):
            response = self.client.post(
                '/api/v1/auth/verify-email',
                {'code': 'A1B2C3D4'},
                content_type='application/json',
            )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.json()['user']['email'], 'jane@example.com')
        self.assertEqual(self.client.session['_auth_user_id'], user_document['_id'])
        self.assertNotIn('pending_signup_email', self.client.session)

    def test_logout_post_expires_the_session(self):
        user = build_user()
        with patch('apps.accounts.signals.get_database', return_value=MagicMock()):
            self.client.force_login(user, backend='apps.accounts.backends.MongoDBAuthenticationBackend')
        self.assertIn('_auth_user_id', self.client.session)
        session_key = self.client.session.session_key

        with (
            patch('apps.accounts.backends.MongoDBAuthenticationBackend.get_user', return_value=user),
            patch('apps.accounts.signals.get_database', return_value=MagicMock()),
        ):
            response = self.client.post(reverse('auth_logout'), {'next': '/'})

        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "You're Signed Out")
        self.assertNotContains(response, 'name="csrfmiddlewaretoken"')
        session_store = import_module(settings.SESSION_ENGINE).SessionStore(session_key)
        self.assertFalse(session_store.exists(session_key))
        self.assertEqual(response['Cache-Control'], 'no-store')
        self.assertEqual(response.cookies[settings.SESSION_COOKIE_NAME]['max-age'], 0)

    def test_authenticated_get_logout_does_not_show_a_logout_confirmation(self):
        user = build_user()
        with patch('apps.accounts.signals.get_database', return_value=MagicMock()):
            self.client.force_login(user, backend='apps.accounts.backends.MongoDBAuthenticationBackend')

        with patch(
            'apps.accounts.backends.MongoDBAuthenticationBackend.get_user',
            return_value=user,
        ), patch('apps.accounts.signals.get_database', return_value=MagicMock()):
            response = self.client.get('/logout')

        self.assertRedirects(response, '/dashboard', fetch_redirect_response=False)
        self.assertIn('_auth_user_id', self.client.session)

    def test_api_logout_post_expires_the_authenticated_session(self):
        user = build_user()
        with patch('apps.accounts.signals.get_database', return_value=MagicMock()):
            self.client.force_login(user, backend='apps.accounts.backends.MongoDBAuthenticationBackend')
        self.assertIn('_auth_user_id', self.client.session)
        session_key = self.client.session.session_key

        with patch('apps.accounts.signals.get_database', return_value=MagicMock()):
            response = self.client.post(
                '/api/v1/auth/logout',
                {},
                content_type='application/json',
            )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {'detail': 'Signed out.'})
        session_store = import_module(settings.SESSION_ENGINE).SessionStore(session_key)
        self.assertFalse(session_store.exists(session_key))
        self.assertNotIn('_auth_user_id', self.client.session)
        self.assertEqual(response['Cache-Control'], 'no-store')
        self.assertEqual(response.cookies[settings.SESSION_COOKIE_NAME]['max-age'], 0)
        self.assertEqual(self.client.get('/api/v1/auth/me').status_code, 403)


class AuthServiceTests(TestCase):
    def setUp(self):
        self.collections = {
            name: MagicMock()
            for name in ('users', 'signup_verifications', 'password_resets')
        }
        self.database = MagicMock()
        self.database.__getitem__.side_effect = self.collections.__getitem__
        self.database['users'].find_one.return_value = None
        self.database['signup_verifications'].find_one.return_value = None

    def test_signup_code_is_eight_characters_hashed_and_expires_in_five_minutes(self):
        with (
            patch('apps.accounts.services.get_database', return_value=self.database),
            patch('apps.accounts.services.send_email', return_value=True) as send_email,
        ):
            expires_at = begin_email_verification({
                'email': 'new@example.com',
                'username': 'newmember',
                'full_name': 'New Member',
                'profile_type': '',
                'password': 'CorrectHorseBatteryStaple!42',
            })

        payload = self.collections['signup_verifications'].replace_one.call_args.args[1]
        code = send_email.call_args.args[1].split(' is ', 1)[1].split('.', 1)[0]
        self.assertRegex(code, r'^[A-Z0-9]{8}$')
        self.assertTrue(check_password(code, payload['code_hash']))
        self.assertNotEqual(payload['code_hash'], code)
        self.assertEqual(expires_at - payload['created_at'], timedelta(minutes=5))
        html_message = send_email.call_args.kwargs['html_message']
        self.assertIn('Verify your email', html_message)
        self.assertIn(code, html_message)
        self.assertIn('5 minutes', html_message)

    def test_google_sign_in_reuses_existing_account_by_verified_email(self):
        existing = {
            '_id': ObjectId(),
            'email': 'member@example.com',
            'username': 'member',
            'auth_provider': 'credentials',
            'is_active': True,
        }
        self.collections['users'].find_one.return_value = existing

        with patch('apps.accounts.services.get_database', return_value=self.database):
            user = create_google_user({
                'id': 'google-user-id',
                'email': 'Member@Example.com',
                'verified_email': True,
            })

        self.assertEqual(user, existing)
        self.collections['users'].insert_one.assert_not_called()

    def test_google_sign_in_creates_user_from_verified_google_profile(self):
        self.collections['users'].find_one.return_value = None
        self.collections['users'].insert_one.return_value.inserted_id = ObjectId()
        profile = {
            'id': 'google-user-id',
            'email': 'Member@Example.com',
            'given_name': 'Jane',
            'family_name': 'Doe',
            'picture': 'https://example.test/profile.png',
        }

        with patch('apps.accounts.services.get_database', return_value=self.database):
            user = create_google_user(profile)

        created = self.collections['users'].insert_one.call_args.args[0]
        self.assertEqual(user['_id'], self.collections['users'].insert_one.return_value.inserted_id)
        self.assertEqual(created['email'], 'member@example.com')
        self.assertEqual(created['first_name'], 'Jane')
        self.assertEqual(created['last_name'], 'Doe')
        self.assertEqual(created['profile_image'], profile['picture'])
        self.assertEqual(created['google_id'], 'google-user-id')
        self.assertTrue(created['email_verified'])
        self.assertEqual(created['auth_provider'], 'google')

    def test_registration_send_verify_and_account_persist_as_one_flow(self):
        with (
            patch('apps.accounts.services.get_database', return_value=self.database),
            patch('apps.accounts.services.send_email', return_value=True) as send_email,
        ):
            expires_at = begin_email_verification({
                'email': 'New@Example.com',
                'username': 'NewMember',
                'full_name': 'New Member',
                'profile_type': 'Legal Writer',
                'password': 'CorrectHorseBatteryStaple!42',
            })

        pending = self.collections['signup_verifications'].replace_one.call_args.args[1]
        pending['_id'] = ObjectId()
        code = send_email.call_args.args[1].split(' is ', 1)[1].split('.', 1)[0]
        self.assertEqual(pending['email'], 'new@example.com')
        self.assertTrue(check_password(code, pending['code_hash']))
        self.assertEqual(expires_at, pending['expires_at'])
        self.collections['signup_verifications'].find_one.return_value = pending
        self.collections['users'].insert_one.return_value.inserted_id = ObjectId()

        with patch('apps.accounts.services.get_database', return_value=self.database):
            user = verify_email_code('new@example.com', code.lower())

        created_user = self.collections['users'].insert_one.call_args.args[0]
        self.assertEqual(user['_id'], self.collections['users'].insert_one.return_value.inserted_id)
        self.assertEqual(created_user['email'], 'new@example.com')
        self.assertEqual(created_user['username'], 'newmember')
        self.assertEqual(created_user['profile_type'], 'Legal Writer')
        self.assertTrue(created_user['email_verified'])
        self.assertTrue(check_password('CorrectHorseBatteryStaple!42', created_user['password']))
        self.collections['signup_verifications'].delete_one.assert_called_once()

    def test_pending_signup_state_uses_database_expiry_and_resend_time(self):
        now = timezone.now()
        self.collections['signup_verifications'].find_one.return_value = {
            'expires_at': now + timedelta(minutes=4),
            'sent_at': now - timedelta(seconds=40),
        }

        with patch('apps.accounts.services.get_database', return_value=self.database):
            state = get_signup_verification_state('new@example.com')

        self.assertEqual(state['expires_at'], int((now + timedelta(minutes=4)).timestamp()))
        self.assertEqual(state['resend_at'], int((now + timedelta(seconds=20)).timestamp()))

    def test_failed_verification_email_removes_the_pending_code(self):
        with (
            patch('apps.accounts.services.get_database', return_value=self.database),
            patch('apps.accounts.services.send_email', return_value=False),
        ):
            with self.assertRaisesRegex(AuthServiceError, 'could not send the verification email') as error:
                begin_email_verification({
                    'email': 'new@example.com',
                    'username': 'newmember',
                    'full_name': 'New Member',
                    'profile_type': '',
                    'password': 'CorrectHorseBatteryStaple!42',
                })

        self.assertEqual(error.exception.status_code, 503)
        payload = self.collections['signup_verifications'].replace_one.call_args.args[1]
        self.collections['signup_verifications'].delete_one.assert_called_once_with({
            'email': 'new@example.com',
            'code_hash': payload['code_hash'],
        })

    def test_failed_verification_resend_restores_the_previous_code(self):
        old_code_hash = make_password('OLD12345')
        now = timezone.now()
        current = {
            '_id': ObjectId(),
            'email': 'new@example.com',
            'code_hash': old_code_hash,
            'attempts': 1,
            'sent_at': now - timedelta(seconds=61),
            'expires_at': now + timedelta(minutes=5),
            'purge_at': now + timedelta(hours=24),
        }
        updated = {
            **current,
            'code_hash': make_password('NEW12345'),
            'attempts': 0,
            'sent_at': now,
            'expires_at': now + timedelta(minutes=5),
        }
        self.collections['signup_verifications'].find_one.return_value = current
        self.collections['signup_verifications'].find_one_and_update.return_value = updated

        with (
            patch('apps.accounts.services.get_database', return_value=self.database),
            patch('apps.accounts.services.timezone.now', return_value=now),
            patch('apps.accounts.services.send_email', return_value=False),
        ):
            with self.assertRaisesRegex(AuthServiceError, 'could not send the verification email'):
                from .services import resend_email_verification
                resend_email_verification('new@example.com')

        restore_update = self.collections['signup_verifications'].find_one_and_update.call_args_list[-1]
        self.assertEqual(restore_update.args[1]['$set']['code_hash'], old_code_hash)

    def test_signup_verification_creates_user_only_after_valid_code(self):
        verification = {
            '_id': ObjectId(),
            'email': 'new@example.com',
            'username': 'newmember',
            'first_name': 'New',
            'last_name': 'Member',
            'password': make_password('CorrectHorseBatteryStaple!42'),
            'code_hash': make_password('A1B2C3D4'),
            'expires_at': timezone.now() + timedelta(minutes=5),
        }
        self.collections['signup_verifications'].find_one.return_value = verification
        self.collections['signup_verifications'].find_one_and_delete.return_value = verification
        self.collections['users'].insert_one.return_value.inserted_id = verification['_id']

        with patch('apps.accounts.services.get_database', return_value=self.database):
            user = verify_email_code('new@example.com', 'A1B2C3D4')

        inserted_user = self.collections['users'].insert_one.call_args.args[0]
        self.assertEqual(user['_id'], verification['_id'])
        self.assertTrue(inserted_user['email_verified'])
        self.assertEqual(inserted_user['auth_provider'], 'credentials')
        self.assertEqual(inserted_user['password'], verification['password'])
        self.collections['signup_verifications'].delete_one.assert_called_once_with({
            '_id': verification['_id'],
            'code_hash': verification['code_hash'],
        })

    def test_user_insert_failure_keeps_signup_verification_available(self):
        verification = {
            '_id': ObjectId(),
            'email': 'new@example.com',
            'username': 'newmember',
            'first_name': 'New',
            'last_name': 'Member',
            'password': make_password('CorrectHorseBatteryStaple!42'),
            'code_hash': make_password('A1B2C3D4'),
            'expires_at': timezone.now() + timedelta(minutes=5),
        }
        self.collections['signup_verifications'].find_one.return_value = verification
        self.collections['users'].insert_one.side_effect = PyMongoError('database unavailable')

        with patch('apps.accounts.services.get_database', return_value=self.database):
            with self.assertRaises(AuthServiceError) as error:
                verify_email_code('new@example.com', 'A1B2C3D4')

        self.assertEqual(error.exception.status_code, 503)
        self.collections['signup_verifications'].delete_one.assert_not_called()

    def test_retry_after_successful_concurrent_creation_returns_existing_user(self):
        verification = {
            '_id': ObjectId(),
            'email': 'new@example.com',
            'username': 'newmember',
            'first_name': 'New',
            'last_name': 'Member',
            'password': make_password('CorrectHorseBatteryStaple!42'),
            'code_hash': make_password('A1B2C3D4'),
            'expires_at': timezone.now() + timedelta(minutes=5),
        }
        existing_user = {
            '_id': ObjectId(),
            'email': verification['email'],
            'username': verification['username'],
            'auth_provider': 'credentials',
            'email_verified': True,
            'is_active': True,
        }
        self.collections['signup_verifications'].find_one.return_value = verification
        self.collections['users'].insert_one.side_effect = DuplicateKeyError('duplicate key')
        self.collections['users'].find_one.return_value = existing_user

        with patch('apps.accounts.services.get_database', return_value=self.database):
            user = verify_email_code('new@example.com', 'A1B2C3D4')

        self.assertEqual(user['_id'], existing_user['_id'])
        self.collections['signup_verifications'].delete_one.assert_called_once()

    def test_reset_request_sends_a_hashed_thirty_character_one_time_token(self):
        user = {'_id': ObjectId(), 'email': 'member@example.com', 'is_active': True}
        self.collections['users'].find_one.return_value = user
        with (
            patch('apps.accounts.services.get_database', return_value=self.database),
            patch('apps.accounts.services.send_email', return_value=True) as send_email,
        ):
            sent = request_password_reset('member@example.com', lambda token: f'https://example.test/reset/{token}')

        self.assertTrue(sent)
        reset_document = self.collections['password_resets'].insert_one.call_args.args[0]
        reset_url = next(
            line for line in send_email.call_args.args[1].splitlines()
            if line.startswith('https://')
        )
        token = reset_url.rsplit('/', 1)[1]
        self.assertRegex(token, r'^[A-Za-z0-9_-]{30}$')
        self.assertNotEqual(reset_document['token_hash'], token)
        self.assertEqual(reset_document['expires_at'] - reset_document['created_at'], timedelta(minutes=30))
        html_message = send_email.call_args.kwargs['html_message']
        self.assertIn(f'href="https://example.test/reset/{token}"', html_message)
        self.assertIn('30 minutes', html_message)

    def test_failed_reset_email_does_not_revoke_previous_reset_links(self):
        user = {'_id': ObjectId(), 'email': 'member@example.com', 'is_active': True}
        self.collections['users'].find_one.return_value = user
        with (
            patch('apps.accounts.services.get_database', return_value=self.database),
            patch('apps.accounts.services.send_email', return_value=False),
        ):
            with self.assertRaises(AuthServiceError) as error:
                request_password_reset(
                    'member@example.com',
                    lambda token: f'https://example.test/reset/{token}',
                )

        self.assertEqual(error.exception.status_code, 503)
        self.collections['password_resets'].delete_many.assert_not_called()
        self.collections['password_resets'].delete_one.assert_called_once()

    def test_reset_token_is_consumed_when_password_is_changed(self):
        user_id = ObjectId()
        user = {
            '_id': user_id,
            'email': 'member@example.com',
            'username': 'member',
            'first_name': 'Jane',
            'last_name': 'Doe',
            'password': make_password('ExistingStrongPassword#2026'),
            'is_active': True,
        }
        reset = {'_id': ObjectId(), 'user_id': user_id}
        self.collections['password_resets'].find_one.return_value = reset
        self.collections['password_resets'].find_one_and_update.return_value = reset
        self.collections['users'].find_one.return_value = user
        self.collections['users'].update_one.return_value.matched_count = 1
        token = 'A' * 30

        with patch('apps.accounts.services.get_database', return_value=self.database):
            self.assertIsNotNone(get_password_reset_user(token))
            reset_user_password(token, 'DifferentSecurePassphrase#2027')

        self.collections['password_resets'].find_one_and_update.assert_called_once()
        stored_password = self.collections['users'].update_one.call_args.args[1]['$set']['password']
        self.assertTrue(check_password('DifferentSecurePassphrase#2027', stored_password))
        self.collections['password_resets'].delete_many.assert_called_once_with({'user_id': user_id})

    def test_password_update_failure_releases_reset_token_for_retry(self):
        user_id = ObjectId()
        user = {
            '_id': user_id,
            'email': 'member@example.com',
            'username': 'member',
            'first_name': 'Jane',
            'last_name': 'Doe',
            'password': make_password('ExistingStrongPassword#2026'),
            'is_active': True,
        }
        reset = {
            '_id': ObjectId(),
            'user_id': user_id,
            'created_at': timezone.now(),
        }
        self.collections['password_resets'].find_one.return_value = reset
        self.collections['password_resets'].find_one_and_update.return_value = reset
        self.collections['users'].find_one.return_value = user
        self.collections['users'].update_one.side_effect = PyMongoError('database unavailable')

        with patch('apps.accounts.services.get_database', return_value=self.database):
            with self.assertRaises(AuthServiceError) as error:
                reset_user_password('A' * 30, 'DifferentSecurePassphrase#2027')

        self.assertEqual(error.exception.status_code, 503)
        self.collections['password_resets'].update_one.assert_called_once()
        self.assertEqual(
            self.collections['password_resets'].update_one.call_args.args[1],
            {'$unset': {'consumed_at': ''}},
        )

    def test_invalid_reset_token_is_rejected_without_database_access(self):
        with patch('apps.accounts.services.get_database') as get_database:
            with self.assertRaises(AuthServiceError):
                reset_user_password('invalid-token', 'DifferentSecurePassphrase#2027')
        get_database.assert_not_called()
